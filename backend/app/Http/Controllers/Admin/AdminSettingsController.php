<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AdminSettingsController extends Controller
{
    // GET /api/admin/settings : valeurs de config/shop.php (lecture seule)
    public function show(): JsonResponse
    {
        return response()->json([
            'data' => [
                'shipping_cost'           => (float) config('shop.shipping_cost'),
                'free_shipping_threshold' => config('shop.free_shipping_threshold'),
                'low_stock_threshold'     => (int) config('shop.low_stock_threshold'),
                'currency'                => config('shop.currency'),
            ],
        ]);
    }

    // PUT /api/admin/password
    public function updatePassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password'         => ['required', 'string', 'min:8', 'max:255', 'confirmed', 'different:current_password'],
        ], [
            'current_password.required' => 'Veuillez saisir votre mot de passe actuel.',
            'password.required'         => 'Veuillez saisir un nouveau mot de passe.',
            'password.min'              => 'Le mot de passe doit contenir au moins 8 caractères.',
            'password.confirmed'        => 'La confirmation ne correspond pas.',
            'password.different'        => "Le nouveau mot de passe doit être différent de l'actuel.",
        ]);

        $user = $request->user();

        if (! Hash::check($data['current_password'], $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['Mot de passe actuel incorrect.'],
            ]);
        }

        $user->update(['password' => Hash::make($data['password'])]);

        // Les autres sessions (autres appareils) sont déconnectées, celle-ci reste ouverte
        $user->tokens()->where('id', '!=', $user->currentAccessToken()->id)->delete();

        return response()->json(['message' => 'Mot de passe modifié.']);
    }
}