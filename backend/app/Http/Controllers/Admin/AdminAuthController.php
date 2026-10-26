<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\AdminLoginRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AdminAuthController extends Controller
{
    // POST /api/admin/login
    public function login(AdminLoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->validated('email'))->first();

        // Même message dans les 3 cas (email inconnu, mauvais mot de passe, pas admin) :
        // on ne révèle jamais si un compte existe.
        if (
            ! $user
            || ! Hash::check($request->validated('password'), $user->password)
            || ! $user->isAdmin()
        ) {
            throw ValidationException::withMessages([
                'email' => ['Email ou mot de passe incorrect.'],
            ]);
        }

        // Token valable 12 heures, avec la "capacité" admin
        $token = $user->createToken('admin-token', ['admin'], now()->addHours(12));

        return response()->json([
            'token'      => $token->plainTextToken,
            'token_type' => 'Bearer',
            'user'       => $this->userData($user),
        ]);
    }

    // POST /api/admin/logout
    public function logout(Request $request): JsonResponse
    {
        // Supprime uniquement le token utilisé pour cette requête
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnexion réussie.']);
    }

    // GET /api/admin/me
    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $this->userData($request->user())]);
    }

    // On n'expose jamais tout le Model (password hash, remember_token...)
    private function userData(User $user): array
    {
        return [
            'id'    => $user->id,
            'name'  => $user->name,
            'email' => $user->email,
            'role'  => $user->role,
        ];
    }
}