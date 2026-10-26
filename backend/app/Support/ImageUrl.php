<?php

namespace App\Support;

use Illuminate\Support\Facades\Storage;

class ImageUrl
{
    public static function resolve(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        // Déjà une URL complète (images de démonstration)
        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        // Chemin d'un fichier uploadé : storage/app/public/{path}
        return Storage::disk('public')->url($path);
    }
}