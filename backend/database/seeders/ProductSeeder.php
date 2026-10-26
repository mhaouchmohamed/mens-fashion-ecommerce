<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $catalog = [
            'pantalons' => [
                'prefix' => 'PAN',
                'sizes'  => ['S', 'M', 'L', 'XL'],
                'items'  => [
                    ['Srawal Cargo Utility',     249, 329,  true,  ['Noir', 'Kaki']],
                    ['Jean Slim Fit',            279, null, false, ['Bleu', 'Noir']],
                    ['Pantalon Chino Beige',     259, null, false, ['Beige', 'Bleu']],
                    ['Jogging Premium',          199, 249,  true,  ['Noir', 'Gris']],
                    ['Srawal Large Baggy',       289, null, false, ['Noir', 'Bleu']],
                    ['Pantalon Classique Slim',  299, 399,  false, ['Noir', 'Gris']],
                ],
            ],
            'jackets' => [
                'prefix' => 'JAC',
                'sizes'  => ['S', 'M', 'L', 'XL', 'XXL'],
                'items'  => [
                    ['Jacket Noir Premium',  499, 649,  true,  ['Noir']],
                    ['Veste Denim Oversize', 449, null, false, ['Bleu', 'Noir']],
                    ['Bomber Classic',       399, 499,  false, ['Noir', 'Kaki']],
                    ['Veste Coupe-Vent',     349, null, false, ['Noir', 'Gris']],
                    ['Doudoune Légère',      599, 749,  true,  ['Noir', 'Bleu']],
                    ['Veste Teddy',          429, null, false, ['Beige', 'Noir']],
                ],
            ],
            'sweatshirts' => [
                'prefix' => 'SWE',
                'sizes'  => ['S', 'M', 'L', 'XL', 'XXL'],
                'items'  => [
                    ['Hoodie Capitcho Essential', 249, 329,  true,  ['Noir', 'Gris', 'Blanc']],
                    ['Sweat Col Rond',            199, null, false, ['Gris', 'Blanc']],
                    ['Pull Maille Premium',       279, null, false, ['Beige', 'Noir']],
                    ['Hoodie Oversize Street',    299, 379,  false, ['Noir', 'Blanc']],
                    ['Sweat Zippé',               259, null, false, ['Gris', 'Bleu']],
                    ['Pull Col V',                229, 299,  false, ['Bleu', 'Noir']],
                ],
            ],
            'chaussures' => [
                'prefix' => 'CHA',
                'sizes'  => ['40', '41', '42', '43', '44', '45'],
                'items'  => [
                    ['Sneakers Urban White',  399, 499,  true,  ['Blanc', 'Noir']],
                    ['Sneakers Running Pro',  449, null, false, ['Noir', 'Gris']],
                    ['Sneakers Montantes',    429, 549,  false, ['Blanc', 'Noir']],
                    ['Baskets Retro Classic', 379, null, false, ['Blanc', 'Gris']],
                    ['Chaussures Casual',     459, null, false, ['Noir']],
                    ['Sneakers Chunky',       479, 599,  true,  ['Blanc', 'Noir']],
                ],
            ],
        ];

        // Un produit en rupture totale, pour tester l'affichage "Rupture de stock"
        $outOfStockSlugs = ['pantalon-classique-slim'];

        foreach ($catalog as $categorySlug => $config) {
            $category = Category::where('slug', $categorySlug)->firstOrFail();

            foreach ($config['items'] as $index => [$name, $price, $oldPrice, $featured, $colors]) {
                $slug = Str::slug($name);

                $product = Product::create([
                    'category_id' => $category->id,
                    'name'        => $name,
                    'slug'        => $slug,
                    'reference'   => sprintf('%s-%03d', $config['prefix'], $index + 1),
                    'description' => "{$name} : coupe moderne, matières de qualité et grand confort au quotidien. Livraison partout au Maroc, paiement à la livraison.",
                    'price'       => $price,
                    'old_price'   => $oldPrice,
                    'stock'       => 0, // recalculé plus bas
                    'main_image'  => "https://picsum.photos/seed/{$slug}-1/800/1000",
                    'is_active'   => true,
                    'is_featured' => $featured,
                ]);

                // 3 images par produit
                foreach ([1, 2, 3] as $position) {
                    ProductImage::create([
                        'product_id' => $product->id,
                        'image'      => "https://picsum.photos/seed/{$slug}-{$position}/800/1000",
                        'sort_order' => $position,
                    ]);
                }

                // Variantes : chaque taille x chaque couleur
                $totalStock = 0;
                foreach ($config['sizes'] as $size) {
                    foreach ($colors as $color) {
                        $stock = in_array($slug, $outOfStockSlugs) ? 0 : random_int(0, 15);
                        $totalStock += $stock;

                        ProductVariant::create([
                            'product_id'       => $product->id,
                            'size'             => $size,
                            'color'            => $color,
                            'stock'            => $stock,
                            'additional_price' => 0,
                        ]);
                    }
                }

                // Le stock général du produit = somme des stocks des variantes
                $product->update(['stock' => $totalStock]);
            }
        }
    }
}