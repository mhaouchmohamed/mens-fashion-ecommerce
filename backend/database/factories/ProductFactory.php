<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ProductFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'category_id' => Category::factory(),
            'name'        => ucfirst($name),
            'slug'        => Str::slug($name),
            'reference'   => strtoupper(fake()->unique()->bothify('REF-####')),
            'description' => fake()->paragraph(),
            'price'       => fake()->randomFloat(2, 99, 999),
            'old_price'   => null,
            'stock'       => 0,
            'main_image'  => null,
            'is_active'   => true,
            'is_featured' => false,
        ];
    }

    // Product::factory()->onSale()->create() : produit en promotion (+25 %)
    public function onSale(): static
    {
        return $this->state(fn (array $attributes) => [
            'old_price' => round($attributes['price'] * 1.25, 2),
        ]);
    }
}