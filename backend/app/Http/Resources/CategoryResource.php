<?php

namespace App\Http\Resources;

use App\Support\ImageUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'name'           => $this->name,
            'slug'           => $this->slug,
            'description'    => $this->description,
            'image'          => ImageUrl::resolve($this->image),
            'is_active' => $this->is_active,
            // présent seulement si on a fait withCount('products')
            'products_count' => $this->whenCounted('products'),
        ];
    }
}