<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // commande sans compte client
    }

    // Nettoie le téléphone avant validation : "06 12-34.56.78" devient "0612345678"
    protected function prepareForValidation(): void
    {
        if (is_string($this->customer_phone)) {
            $this->merge([
                'customer_phone' => preg_replace('/[\s.\-()]/', '', $this->customer_phone),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'customer_name'  => ['required', 'string', 'min:3', 'max:100'],
            // Formats acceptés : 06XXXXXXXX, 07XXXXXXXX, 05XXXXXXXX, +2126XXXXXXXX, 002126XXXXXXXX
            'customer_phone' => ['required', 'regex:/^(?:\+212|00212|0)[5-7]\d{8}$/'],
            'customer_email' => ['nullable', 'email:rfc', 'max:150'],
            'city'           => ['required', 'string', 'max:100'],
            'region'         => ['required', 'string', 'max:100'],
            'address'        => ['required', 'string', 'min:10', 'max:500'],
            'note'           => ['nullable', 'string', 'max:500'],

            // Le panier : uniquement id + quantité + variante. Jamais de prix.
            'items'                => ['required', 'array', 'min:1', 'max:20'],
            'items.*.product_id'   => ['required', 'integer'],
            'items.*.quantity'     => ['required', 'integer', 'min:1', 'max:10'],
            'items.*.size'         => ['nullable', 'string', 'max:20'],
            'items.*.color'        => ['nullable', 'string', 'max:30'],
        ];
    }

    public function messages(): array
    {
        return [
            'customer_name.required'  => 'Veuillez saisir votre nom complet.',
            'customer_name.min'       => 'Le nom est trop court.',
            'customer_phone.required' => 'Veuillez saisir votre numéro de téléphone.',
            'customer_phone.regex'    => 'Numéro invalide. Exemple : 06 12 34 56 78.',
            'customer_email.email'    => 'Adresse email invalide.',
            'city.required'           => 'Veuillez saisir votre ville.',
            'region.required'         => 'Veuillez saisir votre région.',
            'address.required'        => 'Veuillez saisir votre adresse complète.',
            'address.min'             => 'Veuillez saisir une adresse plus précise.',
            'items.required'          => 'Votre panier est vide.',
            'items.min'               => 'Votre panier est vide.',
            'items.*.quantity.min'    => 'La quantité doit être d\'au moins 1.',
            'items.*.quantity.max'    => 'Quantité maximale par article : 10.',
        ];
    }
}