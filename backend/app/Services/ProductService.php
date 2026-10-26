<?php

namespace App\Services;

use App\Models\Product;
use App\Support\ImageStorage;
use App\Support\Slug;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Throwable;

class ProductService
{
    private const FIELDS = [
        'category_id', 'name', 'reference', 'description',
        'price', 'old_price', 'stock', 'is_active', 'is_featured',
    ];

    public function create(array $data): Product
    {
        $stored = []; // fichiers enregistrés pendant cette requête

        try {
            $product = DB::transaction(function () use ($data, &$stored) {
                $product = Product::create(array_merge(
                    Arr::only($data, self::FIELDS),
                    ['slug' => Slug::unique(Product::class, $data['name'])]
                ));

                $this->saveMainImage($product, $data['main_image'] ?? null, $stored);
                $this->saveGallery($product, $data['images'] ?? [], $stored);
                $this->syncVariants($product, $data['variants'] ?? []);
                $this->refreshStock($product);

                return $product;
            });
        } catch (Throwable $e) {
            foreach ($stored as $path) {
                ImageStorage::delete($path);
            }
            throw $e;
        }

        return $product->load(['category', 'images', 'variants']);
    }

    public function update(Product $product, array $data): Product
    {
        $stored   = [];
        $toDelete = []; // anciens fichiers, supprimés seulement si tout a réussi

        try {
            DB::transaction(function () use ($product, $data, &$stored, &$toDelete) {
                // Le slug ne change pas : les URLs /product/{slug} restent stables (SEO)
                $product->update(Arr::only($data, self::FIELDS));

                if (! empty($data['main_image'])) {
                    $toDelete[] = $product->main_image;
                    $this->saveMainImage($product, $data['main_image'], $stored);
                }

                $this->saveGallery($product, $data['images'] ?? [], $stored);

                if (! empty($data['clear_variants'])) {
                    $product->variants()->delete();
                } elseif (array_key_exists('variants', $data)) {
                    $this->syncVariants($product, $data['variants'] ?? []);
                }

                $this->refreshStock($product);
            });
        } catch (Throwable $e) {
            foreach ($stored as $path) {
                ImageStorage::delete($path);
            }
            throw $e;
        }

        foreach ($toDelete as $path) {
            ImageStorage::delete($path);
        }

        return $product->fresh(['category', 'images', 'variants']);
    }

    public function delete(Product $product): void
    {
        // On récupère les chemins AVANT la suppression
        $paths = $product->images()->pluck('image')->push($product->main_image)->all();

        // Les lignes product_images et product_variants partent en cascade (migrations).
        // Les order_items gardent leur historique (product_id passe à NULL).
        $product->delete();

        foreach ($paths as $path) {
            ImageStorage::delete($path);
        }
    }

    public function deleteImage(\App\Models\ProductImage $image): void
    {
        $path = $image->image;
        $image->delete();
        ImageStorage::delete($path);
    }

    private function saveMainImage(Product $product, $file, array &$stored): void
    {
        if (! $file) {
            return;
        }

        $path     = ImageStorage::store($file, 'products');
        $stored[] = $path;
        $product->update(['main_image' => $path]);
    }

    private function saveGallery(Product $product, array $files, array &$stored): void
    {
        $order = (int) $product->images()->max('sort_order');

        foreach ($files as $file) {
            $path     = ImageStorage::store($file, 'products');
            $stored[] = $path;

            $product->images()->create(['image' => $path, 'sort_order' => ++$order]);
        }
    }

    // Variante avec id : mise à jour. Sans id : création. Absente de la liste : supprimée.
    private function syncVariants(Product $product, array $variants): void
    {
        if ($variants === []) {
            return;
        }

        $keepIds = collect($variants)->pluck('id')->filter()->all();
        $product->variants()->whereNotIn('id', $keepIds)->delete();

        foreach ($variants as $variant) {
            $attributes = [
                'size'             => $variant['size'] ?? null,
                'color'            => $variant['color'] ?? null,
                'stock'            => $variant['stock'],
                'additional_price' => $variant['additional_price'] ?? 0,
            ];

            if (! empty($variant['id'])) {
                $product->variants()->whereKey($variant['id'])->update($attributes);
            } else {
                $product->variants()->create($attributes);
            }
        }
    }

    // Si le produit a des variantes, son stock général = somme des variantes
    private function refreshStock(Product $product): void
    {
        if ($product->variants()->exists()) {
            $product->update(['stock' => (int) $product->variants()->sum('stock')]);
        }
    }
}