<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Pantalons',   'slug' => 'pantalons',   'description' => 'Srawal, jeans et pantalons pour toutes les occasions : coupes modernes et confortables.'],
            ['name' => 'Jackets',     'slug' => 'jackets',     'description' => 'Vestes, bombers et doudounes pour affirmer votre style en toute saison.'],
            ['name' => 'Sweatshirts', 'slug' => 'sweatshirts', 'description' => 'Hoodies, pulls et sweats à capuche (Capitcho) pour un confort au quotidien.'],
            ['name' => 'Chaussures',  'slug' => 'chaussures',  'description' => 'Sneakers et baskets tendance, pensées pour le confort et le style.'],
        ];

        foreach ($categories as $data) {
            Category::updateOrCreate(
                ['slug' => $data['slug']],
                $data + [
                    // Image de démonstration (remplacée plus tard par de vraies photos uploadées)
                    'image'     => "https://picsum.photos/seed/cat-{$data['slug']}/800/1000",
                    'is_active' => true,
                ]
            );
        }
    }
}