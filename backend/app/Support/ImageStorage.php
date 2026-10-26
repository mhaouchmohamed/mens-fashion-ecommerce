<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;
use Throwable;

class ImageStorage
{
    // Réduit l'image (1200 x 1500 max, jamais agrandie), la convertit en WebP et l'enregistre
    // sous un nom aléatoire : "products/Xk3f...webp". L'extension vient de nous, pas du client.
    public static function store(UploadedFile $file, string $folder): string
    {
        $path = $folder . '/' . Str::random(40) . '.webp';

        try {
            $encoded = (new ImageManager(new Driver()))
                ->read($file->getRealPath())
                ->scaleDown(width: 1200, height: 1500)
                ->toWebp(quality: 82);

            Storage::disk('public')->put($path, (string) $encoded);

            return $path;
        } catch (Throwable) {
            // GD sans support WebP ou image illisible : on garde l'original (déjà validé par Laravel)
            return $file->store($folder, 'public');
        }
    }

    // Supprime le fichier du disque. Les URLs de démo (picsum) sont ignorées.
    public static function delete(?string $path): void
    {
        if (! $path || str_starts_with($path, 'http')) {
            return;
        }

        Storage::disk('public')->delete($path);
    }
}