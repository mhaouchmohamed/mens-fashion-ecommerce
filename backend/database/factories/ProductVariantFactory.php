<?php

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProductVariantFactory extends Factory
{
    public function definition(): array
    {
        return [
            'product_id'       => Product::factory(),
            'size'             => fake()->randomElement(['S', 'M', 'L', 'XL', 'XXL']),
            'color'            => fake()->randomElement(['Noir', 'Blanc', 'Gris', 'Bleu']),
            'stock'            => fake()->numberBetween(0, 15),
            'additional_price' => 0,
        ];
    }
}