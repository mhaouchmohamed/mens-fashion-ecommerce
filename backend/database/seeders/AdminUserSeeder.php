<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
                // Jamais de compte avec mot de passe connu en production
        if (app()->environment('production')) {
            $this->command?->warn("AdminUserSeeder ignoré en production : créez l'administrateur avec tinker.");

            return;
        }
        // Compte de test uniquement. À changer avant toute mise en production.
        User::updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name'     => 'Administrateur',
                'password' => Hash::make('Admin123!'),
                'role'     => 'admin',
            ]
        );
    }
}