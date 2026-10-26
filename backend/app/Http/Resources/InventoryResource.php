<?php

namespace App\Http\Resources;

use App\Support\ImageUrl;
use App\Support\StockStatus;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InventoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'           => $this->id,
            'name'         => $this->name,
            'reference'    => $this->reference,
            'main_image'   => ImageUrl::resolve($this->main_image),
            'category'     => $this->category?->name,
            'is_active'    => $this->is_active,
            'stock'        => $this->stock,
            'stock_status' => StockStatus::for($this->stock),
            'has_variants' => $this->variants->isNotEmpty(),

            'variants' => $this->variants->map(fn ($variant) => [
                'id'           => $variant->id,
                'size'         => $variant->size,
                'color'        => $variant->color,
                'stock'        => $variant->stock,
                'stock_status' => StockStatus::for($variant->stock),
            ])->values(),
        ];
    }
}