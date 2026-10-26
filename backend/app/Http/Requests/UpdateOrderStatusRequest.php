<?php

namespace App\Http\Requests;

use App\Models\Order;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateOrderStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // protégé par auth:sanctum + admin
    }

    public function rules(): array
    {
        return [
            'status' => ['required', 'string', Rule::in(Order::STATUSES)],
        ];
    }

    public function messages(): array
    {
        return [
            'status.required' => 'Veuillez choisir un statut.',
            'status.in'       => 'Statut invalide.',
        ];
    }
}