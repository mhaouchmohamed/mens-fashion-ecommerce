<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
    'admin' => \App\Http\Middleware\EnsureUserIsAdmin::class,
    
]);
            $middleware->api(append: [\App\Http\Middleware\SecurityHeaders::class]);

        // 120 requêtes par minute et par IP (ou par utilisateur connecté) sur toute l'API
        $middleware->throttleApi();

        // Derrière Nginx sur le même serveur : fait confiance à l'IP réelle transmise
        $middleware->trustProxies(at: '127.0.0.1');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Toute erreur sous /api/* est renvoyée en JSON (401, 403, 404, 422...),
// même si l'en-tête Accept: application/json est oublié
        $exceptions->shouldRenderJsonWhen(function ($request, $e) {
            return $request->is('api/*') || $request->expectsJson();
});
    })->create();
