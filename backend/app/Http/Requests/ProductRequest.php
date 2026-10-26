<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // l'accès est déjà protégé par auth:sanctum + admin
    }

    protected function prepareForValidation(): void
{
    logger()->info('Product upload debug', [
        'method' => $this->method(),
        'content_type' => $this->header('Content-Type'),
        'has_main_image' => $this->hasFile('main_image'),
        'file_keys' => array_keys($this->allFiles()),
        'content_length' => $this->header('Content-Length'),
    ]);
}

    public function rules(): array
    {
        // Sur la route de modification, "product" est le Model ; sur la création, c'est null
        $product = $this->route('product');

        return [
            'name'        => ['required', 'string', 'max:150'],
            'reference'   => ['required', 'string', 'max:50', Rule::unique('products', 'reference')->ignore($product?->id)],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'description' => ['nullable', 'string', 'max:5000'],
            'price'       => ['required', 'numeric', 'min:1', 'max:1000000'],
            'old_price'   => ['nullable', 'numeric', 'gt:price', 'max:1000000'],
            'stock'       => ['nullable', 'integer', 'min:0', 'max:100000'],
            'is_active'   => ['nullable', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],

            // Image principale : obligatoire à la création, optionnelle ensuite
            'main_image'  => [$product ? 'nullable' : 'required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'images'      => ['nullable', 'array', 'max:8'],
            'images.*'    => ['image', 'mimes:jpg,jpeg,png,webp', 'max:2048'], // 2048 Ko = 2 Mo

            // Variantes (si absent à la modification : variantes inchangées)
            'variants'                    => ['nullable', 'array', 'max:60'],
            'variants.*.id'               => ['nullable', 'integer'],
            'variants.*.size'             => ['nullable', 'string', 'max:20', 'required_without:variants.*.color'],
            'variants.*.color'            => ['nullable', 'string', 'max:30', 'required_without:variants.*.size'],
            'variants.*.stock'            => ['required', 'integer', 'min:0', 'max:100000'],
            'variants.*.additional_price' => ['nullable', 'numeric', 'min:0', 'max:1000000'],

            // Envoyer clear_variants=1 pour supprimer toutes les variantes
            'clear_variants' => ['nullable', 'boolean'],
        ];
    }

    // Interdit deux variantes identiques (même taille + même couleur) dans la même requête
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $seen = [];

            foreach ((array) $this->input('variants', []) as $i => $variant) {
                $key = mb_strtolower(($variant['size'] ?? '') . '|' . ($variant['color'] ?? ''));

                if (isset($seen[$key])) {
                    $validator->errors()->add("variants.$i.size", 'Cette combinaison taille/couleur existe déjà.');
                }

                $seen[$key] = true;
            }
        });
    }

    public function messages(): array
    {
        return [
            'name.required'        => 'Le nom du produit est obligatoire.',
            'reference.required'   => 'La référence est obligatoire.',
            'reference.unique'     => 'Cette référence existe déjà.',
            'category_id.required' => 'Veuillez choisir une catégorie.',
            'category_id.exists'   => 'Catégorie invalide.',
            'price.required'       => 'Le prix est obligatoire.',
            'price.min'            => 'Le prix doit être supérieur à 0.',
            'old_price.gt'         => "L'ancien prix doit être supérieur au prix actuel.",
            'main_image.required'  => "L'image principale est obligatoire.",
            'main_image.image'     => 'Le fichier doit être une image.',
            'main_image.mimes'     => 'Formats acceptés : JPG, PNG, WEBP.',
            'main_image.max'       => "L'image ne doit pas dépasser 2 Mo.",
            'images.max'           => 'Maximum 8 images supplémentaires par envoi.',
            'images.*.image'       => 'Chaque fichier doit être une image.',
            'images.*.mimes'       => 'Formats acceptés : JPG, PNG, WEBP.',
            'images.*.max'         => 'Chaque image ne doit pas dépasser 2 Mo.',
            'variants.*.size.required_without'  => 'Indiquez une taille ou une couleur.',
            'variants.*.color.required_without' => 'Indiquez une taille ou une couleur.',
            'variants.*.stock.required'         => 'Le stock de la variante est obligatoire.',
        ];
    }
}