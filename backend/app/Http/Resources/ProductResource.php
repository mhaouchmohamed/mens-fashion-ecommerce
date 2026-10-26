<?php

namespace App\Http\Resources;

use App\Support\ImageUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'               => $this->id,
            'name'             => $this->name,
            'slug'             => $this->slug,
            'reference'        => $this->reference,
            'description'      => $this->description,
            'price'            => (float) $this->price,
            'old_price'        => $this->old_price !== null ? (float) $this->old_price : null,
            'is_on_sale'       => $this->is_on_sale,
            'discount_percent' => $this->discount_percent,
            'stock'            => $this->stock,
            'in_stock'         => $this->stock > 0,
            'is_new'           => $this->created_at->gt(now()->subDays(30)), // badge NEW
            'is_featured'      => $this->is_featured,
            'is_active'        => $this->is_active,
            'category_id'      => $this->category_id,
            'created_at'       => $this->created_at?->toIso8601String(),
            'main_image'       => ImageUrl::resolve($this->main_image),

            // whenLoaded : inclus seulement si la relation a été chargée (évite les requêtes en trop)
            'category' => new CategoryResource($this->whenLoaded('category')),

            'images' => $this->whenLoaded('images', fn () => $this->images->map(fn ($image) => [
                'id'  => $image->id,
                'url' => ImageUrl::resolve($image->image),
            ])),

            'variants' => $this->whenLoaded('variants', fn () => $this->variants->map(fn ($variant) => [
                'id'               => $variant->id,
                'size'             => $variant->size,
                'color'            => $variant->color,
                'stock'            => $variant->stock,
                'additional_price' => (float) $variant->additional_price,
            ])),

            // Listes prêtes pour les sélecteurs React (tailles / couleurs)
            'sizes' => $this->whenLoaded('variants', fn () =>
                $this->variants->pluck('size')->filter()->unique()->values()),

            'colors' => $this->whenLoaded('variants', fn () =>
                $this->variants->pluck('color')->filter()->unique()->values()),
        ];
    }
}