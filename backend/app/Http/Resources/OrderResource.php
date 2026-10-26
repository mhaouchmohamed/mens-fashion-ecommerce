<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'order_number'   => $this->order_number,
            'status'         => $this->status,
            'allowed_transitions' => $this->allowedTransitions(),
            'items_count'         => $this->whenCounted('items'),   
            'payment_method' => $this->payment_method,
            'customer_name'  => $this->customer_name,
            'customer_phone' => $this->customer_phone,
            'customer_email' => $this->customer_email,
            'city'           => $this->city,
            'region'         => $this->region,
            'address'        => $this->address,
            'note'           => $this->note,
            'subtotal'       => (float) $this->subtotal,
            'shipping_cost'  => (float) $this->shipping_cost,
            'total'          => (float) $this->total,
            'created_at'     => $this->created_at->toIso8601String(),

            'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($item) => [
                'id'           => $item->id,
                'product_id'   => $item->product_id,
                'product_name' => $item->product_name,
                'price'        => (float) $item->price,
                'quantity'     => $item->quantity,
                'size'         => $item->size,
                'color'        => $item->color,
                'subtotal'     => (float) $item->subtotal,
            ])),
        ];
    }
}