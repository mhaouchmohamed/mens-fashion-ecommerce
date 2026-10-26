<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductIndexRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // routes publiques
    }

    public function rules(): array
    {
        return [
            'q'         => ['nullable', 'string', 'min:2', 'max:100'],
            'category'  => ['nullable', 'string', 'exists:categories,slug'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0'],
            'size'      => ['nullable', 'string', 'max:20'],
            'color'     => ['nullable', 'string', 'max:30'],
            'in_stock'  => ['nullable', 'boolean'],   // envoyer 1 ou 0
            'on_sale'   => ['nullable', 'boolean'],   // envoyer 1 ou 0
            'sort'      => ['nullable', Rule::in(['latest', 'price_asc', 'price_desc', 'popular'])],
            'per_page'  => ['nullable', 'integer', 'min:1', 'max:48'],
        ];
    }
}