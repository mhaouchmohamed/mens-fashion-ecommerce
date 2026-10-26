<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductIndexRequest;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\ProductResource;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use App\Models\ProductVariant;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class ProductController extends Controller
{
    // GET /api/products
    public function index(ProductIndexRequest $request): AnonymousResourceCollection
    {
        return $this->paginatedList($request->validated());
    }

    // GET /api/products/category/{slug}
    public function category(ProductIndexRequest $request, string $slug): AnonymousResourceCollection
    {
        $category = Category::where('slug', $slug)->where('is_active', true)->firstOrFail();

        // On force le filtre catégorie avec le slug de l'URL
        return $this->paginatedList(array_merge($request->validated(), ['category' => $slug]))
            ->additional(['category' => new CategoryResource($category)]); // titre + description de la page
    }

    // GET /api/products/search?q=
    public function search(ProductIndexRequest $request): AnonymousResourceCollection
    {
        // Ici, q est obligatoire
        $request->validate(['q' => ['required', 'string', 'min:2', 'max:100']]);

        return $this->paginatedList($request->validated());
    }

    // GET /api/products/featured
    public function featured(): AnonymousResourceCollection
    {
        $products = Product::published()
            ->where('is_featured', true)
            ->with(['category', 'variants'])
            ->orderByDesc('id')
            ->limit(8)
            ->get();

        return ProductResource::collection($products);
    }

        // GET /api/products/filters?category=slug
    // Résultat mis en cache 60 secondes : le panneau de filtres n'a pas besoin d'être exact à la seconde.
    public function filters(Request $request): JsonResponse
    {
        $data     = $request->validate(['category' => ['nullable', 'string', 'exists:categories,slug']]);
        $category = $data['category'] ?? null;

        $payload = Cache::remember('product-filters:' . ($category ?? 'all'), 60, function () use ($category) {
            $scope = Product::published()->applyFilters(['category' => $category]);

            $variants = ProductVariant::whereIn('product_id', (clone $scope)->select('products.id'))
                ->get(['size', 'color']);

            $order = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

            $sizes = $variants->pluck('size')->filter()->unique()
                ->sort(function ($a, $b) use ($order) {
                    $ia = array_search($a, $order, true);
                    $ib = array_search($b, $order, true);

                    if ($ia !== false && $ib !== false) {
                        return $ia <=> $ib;
                    }
                    if ($ia !== false) {
                        return -1;
                    }
                    if ($ib !== false) {
                        return 1;
                    }

                    return strnatcmp($a, $b);
                })->values()->all();

            $range = (clone $scope)->selectRaw('MIN(price) as min_price, MAX(price) as max_price')->first();

            return [
                'sizes'  => $sizes,
                'colors' => $variants->pluck('color')->filter()->unique()->sort()->values()->all(),
                'price'  => [
                    'min' => (int) floor((float) $range?->min_price),
                    'max' => (int) ceil((float) $range?->max_price),
                ],
            ];
        });

        return response()->json(['data' => $payload]);
    }
    // GET /api/products/{slug}
    public function show(string $slug): ProductResource
    {
        $product = Product::published()
            ->where('slug', $slug)
            ->with(['category', 'images', 'variants'])
            ->firstOrFail(); // 404 automatique si introuvable ou inactif

        return new ProductResource($product);
    }

    // Logique commune : filtres + tri + pagination
    private function paginatedList(array $filters): AnonymousResourceCollection
    {
        $products = Product::query()
            ->published()
            ->with(['category', 'variants']) // eager loading : évite 1 requête par produit (problème N+1)
            ->applyFilters($filters)
            ->applySort($filters['sort'] ?? null)
            ->paginate((int) ($filters['per_page'] ?? 12))
            ->withQueryString(); // garde les filtres dans les liens de pagination

        return ProductResource::collection($products);
    }
}