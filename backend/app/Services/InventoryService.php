<?php

namespace App\Services;

use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InventoryService
{
    // Stock d'un produit SANS variantes
    public function setProductStock(Product $product, int $stock): Product
    {
        return DB::transaction(function () use ($product, $stock) {
            $locked = Product::whereKey($product->id)->lockForUpdate()->firstOrFail();

            // Avec des variantes, le stock du produit est la somme des variantes :
            // le modifier directement créerait une incohérence.
            if ($locked->variants()->exists()) {
                throw ValidationException::withMessages([
                    'stock' => ['Ce produit a des variantes : modifiez le stock de chaque variante.'],
                ]);
            }

            $locked->update(['stock' => $stock]);

            return $locked;
        });
    }

    // Stock d'une variante, puis recalcul du stock du produit
    public function setVariantStock(ProductVariant $variant, int $stock): Product
    {
        return DB::transaction(function () use ($variant, $stock) {
            // Même ordre que OrderService : produit d'abord, variante ensuite (évite les deadlocks)
            $product = Product::whereKey($variant->product_id)->lockForUpdate()->firstOrFail();
            $locked  = ProductVariant::whereKey($variant->id)->lockForUpdate()->firstOrFail();

            $locked->update(['stock' => $stock]);

            $product->update(['stock' => (int) $product->variants()->sum('stock')]);

            return $product;
        });
    }
}