<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Support\ImageUrl;
use Illuminate\Contracts\View\View;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

class SeoController extends Controller
{
    // GET /share/product/{slug}
    // Page lue par WhatsApp / Facebook pour l'aperçu (photo, nom, prix).
    // Les visiteurs humains sont redirigés aussitôt vers la vraie page React.
    public function product(string $slug): View
    {
        $product = Product::published()->where('slug', $slug)->firstOrFail();
        $url     = rtrim(config('shop.frontend_url'), '/') . '/product/' . $product->slug;

        return view('share.product', [
            'product'     => $product,
            'image'       => ImageUrl::resolve($product->main_image),
            'url'         => $url,
            'description' => Str::limit(trim(preg_replace('/\s+/', ' ', strip_tags((string) $product->description))), 160),
            'siteName'    => config('app.name'),
        ]);
    }

    // GET /sitemap.xml
    public function sitemap(): Response
    {
        $base = rtrim(config('shop.frontend_url'), '/');
        $urls = [['loc' => $base . '/', 'lastmod' => null], ['loc' => $base . '/products', 'lastmod' => null]];

        foreach (['about', 'contact', 'delivery', 'cash-on-delivery', 'terms', 'privacy'] as $page) {
            $urls[] = ['loc' => "{$base}/{$page}", 'lastmod' => null];
        }

        foreach (Category::where('is_active', true)->get(['slug', 'updated_at']) as $category) {
            $urls[] = ['loc' => "{$base}/category/{$category->slug}", 'lastmod' => $category->updated_at];
        }

        foreach (Product::published()->get(['slug', 'updated_at']) as $product) {
            $urls[] = ['loc' => "{$base}/product/{$product->slug}", 'lastmod' => $product->updated_at];
        }

        $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n"
            . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";

        foreach ($urls as $item) {
            $xml .= '  <url><loc>' . e($item['loc']) . '</loc>';
            if ($item['lastmod']) {
                $xml .= '<lastmod>' . $item['lastmod']->toAtomString() . '</lastmod>';
            }
            $xml .= "</url>\n";
        }

        return response($xml . '</urlset>', 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }
}