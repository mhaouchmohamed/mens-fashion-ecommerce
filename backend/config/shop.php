<?php

return [
    // Frais de livraison standard (en MAD)
    'shipping_cost' => 30,

    // Livraison gratuite à partir de ce sous-total (mettre null pour la désactiver)
    'free_shipping_threshold' => 1000,

    'currency' => 'MAD',

        // Stock considéré comme "faible" : de 1 à ce nombre inclus
    'low_stock_threshold' => 5,

        // URL publique de la boutique React (liens du sitemap et du partage)
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:5173'),
];