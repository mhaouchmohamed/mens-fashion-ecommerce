<?php

namespace App\Support;

use Illuminate\Support\Str;

class Slug
{
    // "Jacket Noir" devient "jacket-noir", puis "jacket-noir-2" si le slug existe déjà
    public static function unique(string $modelClass, string $name): string
    {
        $base = Str::slug($name) ?: 'item';
        $slug = $base;
        $i    = 2;

        while ($modelClass::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }
}