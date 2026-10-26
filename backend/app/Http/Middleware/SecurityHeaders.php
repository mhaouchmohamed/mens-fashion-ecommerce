<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('X-Frame-Options', 'DENY');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');

        // Les réponses de l'administration ne doivent jamais être mises en cache
        // (données clients, commandes) par un navigateur ou un proxy.
        if ($request->is('api/admin/*')) {
            $response->headers->set('Cache-Control', 'no-store');
        }

        return $response;
    }
}