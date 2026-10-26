<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderService
{
    public function create(array $data): Order
    {
        // Tout ce qui est dans la transaction réussit ensemble, ou est annulé ensemble
        return DB::transaction(function () use ($data) {
            $lines      = $this->mergeDuplicateLines($data['items']);
            $productIds = collect($lines)->pluck('product_id')->unique()->sort()->values();

            // lockForUpdate : personne d'autre ne peut modifier ces lignes avant la fin de la transaction.
            // orderBy('id') : verrouillage toujours dans le même ordre (évite les deadlocks).
            $products = Product::published()
                ->whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $variants = ProductVariant::whereIn('product_id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->groupBy('product_id');

            $orderItems = [];
            $subtotal   = 0;

            foreach ($lines as $line) {
                $product = $products->get($line['product_id']);

                if (! $product) {
                    $this->fail($line['index'], 'Un produit de votre panier n\'est plus disponible.');
                }

                $productVariants = $variants->get($product->id, collect());
                $variant         = null;
                $unitPrice       = (float) $product->price; // prix lu en base, jamais envoyé par React

                if ($productVariants->isNotEmpty()) {
                    // Le produit a des variantes : taille/couleur obligatoires et valides
                    $variant = $productVariants->first(
                        fn (ProductVariant $v) => $v->size === $line['size'] && $v->color === $line['color']
                    );

                    if (! $variant) {
                        $this->fail($line['index'], "Veuillez choisir une taille et une couleur valides pour « {$product->name} ».");
                    }

                    $available  = $variant->stock;
                    $unitPrice += (float) $variant->additional_price;
                } else {
                    $available = $product->stock;
                }

                if ($available < $line['quantity']) {
                    $message = $available === 0
                        ? "« {$product->name} » est en rupture de stock."
                        : "Stock insuffisant pour « {$product->name} » : il en reste {$available}.";

                    $this->fail($line['index'], $message);
                }

                // Décrémentation du stock
                if ($variant) {
                    $variant->stock -= $line['quantity'];
                    $variant->save();
                }
                // Le stock général du produit = somme des variantes, on le garde synchronisé
                $product->stock = max(0, $product->stock - $line['quantity']);
                $product->save();

                $lineSubtotal = round($unitPrice * $line['quantity'], 2);
                $subtotal    += $lineSubtotal;

                $orderItems[] = [
                    'product_id'   => $product->id,
                    'product_name' => $product->name, // copie : l'historique reste correct si le produit change
                    'price'        => $unitPrice,
                    'quantity'     => $line['quantity'],
                    'size'         => $line['size'],
                    'color'        => $line['color'],
                    'subtotal'     => $lineSubtotal,
                ];
            }

            $subtotal = round($subtotal, 2);
            $shipping = $this->shippingCost($subtotal);

            $order = Order::create([
                'order_number'   => $this->generateOrderNumber(),
                'customer_name'  => $data['customer_name'],
                'customer_phone' => $data['customer_phone'],
                'customer_email' => $data['customer_email'] ?? null,
                'city'           => $data['city'],
                'region'         => $data['region'],
                'address'        => $data['address'],
                'note'           => $data['note'] ?? null,
                'subtotal'       => $subtotal,
                'shipping_cost'  => $shipping,
                'total'          => round($subtotal + $shipping, 2),
                'payment_method' => 'cod',                    // imposé par le serveur
                'status'         => Order::STATUS_PENDING,    // imposé par le serveur
            ]);

            $order->items()->createMany($orderItems);

            return $order->load('items');
        });
    }

        // Change le statut selon le workflow. Si la commande est annulée, le stock est restauré.
    public function updateStatus(Order $order, string $newStatus): Order
    {
        return DB::transaction(function () use ($order, $newStatus) {
            // On verrouille la commande : deux clics simultanés sur "Annuler"
            // ne peuvent pas restaurer le stock deux fois.
            $locked = Order::whereKey($order->id)->lockForUpdate()->firstOrFail();

            if (! $locked->canTransitionTo($newStatus)) {
                throw ValidationException::withMessages([
                    'status' => ["Changement impossible : « {$locked->status} » vers « {$newStatus} »."],
                ]);
            }

            if ($newStatus === Order::STATUS_CANCELLED) {
                $this->restoreStock($locked);
            }

            $locked->update(['status' => $newStatus]);

            return $locked->load('items');
        });
    }

    // Remet en stock les articles d'une commande annulée
    private function restoreStock(Order $order): void
    {
        // Lignes dont le produit existe encore (product_id est NULL si le produit a été supprimé)
        $items      = $order->items()->whereNotNull('product_id')->get();
        $productIds = $items->pluck('product_id')->unique()->sort()->values();

        // Même ordre de verrouillage que create() : produits, puis variantes, triés par id
        $products = Product::whereIn('id', $productIds)->orderBy('id')->lockForUpdate()->get()->keyBy('id');
        $variants = ProductVariant::whereIn('product_id', $productIds)->orderBy('id')->lockForUpdate()->get()->groupBy('product_id');

        foreach ($items as $item) {
            $product = $products->get($item->product_id);

            if (! $product) {
                continue;
            }

            $productVariants = $variants->get($product->id, collect());

            if ($productVariants->isEmpty()) {
                // Produit sans variantes : on remet la quantité sur le produit
                $product->stock += $item->quantity;
                continue;
            }

            // Produit avec variantes : on retrouve la variante commandée.
            // Si l'admin l'a supprimée entre-temps, il n'y a rien à restaurer.
            $variant = $productVariants->first(
                fn (ProductVariant $v) => $v->size === $item->size && $v->color === $item->color
            );

            if ($variant) {
                $variant->stock += $item->quantity;
                $variant->save();
            }
        }

        // Pour les produits à variantes, le stock général = somme des variantes
        foreach ($products as $product) {
            $productVariants = $variants->get($product->id, collect());

            if ($productVariants->isNotEmpty()) {
                $product->stock = (int) $productVariants->sum('stock');
            }

            $product->save();
        }
    }

    // Si le même article apparaît deux fois, on additionne les quantités
    private function mergeDuplicateLines(array $items): array
    {
        $lines = [];

        foreach ($items as $index => $item) {
            $size  = $item['size'] ?? null;
            $color = $item['color'] ?? null;
            $key   = "{$item['product_id']}|{$size}|{$color}";

            if (isset($lines[$key])) {
                $lines[$key]['quantity'] += (int) $item['quantity'];
                continue;
            }

            $lines[$key] = [
                'index'      => $index, // position dans le panier, pour les messages d'erreur
                'product_id' => (int) $item['product_id'],
                'size'       => $size,
                'color'      => $color,
                'quantity'   => (int) $item['quantity'],
            ];
        }

        return array_values($lines);
    }

    private function shippingCost(float $subtotal): float
    {
        $threshold = config('shop.free_shipping_threshold');

        if ($threshold !== null && $subtotal >= $threshold) {
            return 0.0;
        }

        return (float) config('shop.shipping_cost');
    }

    // Exemple : CMD-261012-K7Q2X (CMD + date AAMMJJ + 5 caractères aléatoires)
    private function generateOrderNumber(): string
    {
        do {
            $number = 'CMD-' . now()->format('ymd') . '-' . strtoupper(Str::random(5));
        } while (Order::where('order_number', $number)->exists());

        return $number;
    }

    // Lance une erreur 422 : la transaction est annulée automatiquement
    private function fail(int $index, string $message): never
    {
        throw ValidationException::withMessages(["items.$index" => $message]);
    }
}