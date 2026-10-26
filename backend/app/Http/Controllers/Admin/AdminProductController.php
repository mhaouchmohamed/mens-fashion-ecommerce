<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Models\ProductImage;
use App\Services\ProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Arr;
use Illuminate\Validation\Rule;

class AdminProductController extends Controller
{
    public function __construct(private ProductService $products)
    {
    }

    // GET /api/admin/products
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'q'        => ['nullable', 'string', 'min:2', 'max:100'],
            'category' => ['nullable', 'string', 'exists:categories,slug'],
            'status'   => ['nullable', Rule::in(['active', 'inactive'])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        // Pas de scope published() ici : l'admin voit aussi les produits inactifs
        $products = Product::query()
            ->with('category')
            ->applyFilters(Arr::only($filters, ['q', 'category']))
            ->when(($filters['status'] ?? null) === 'active', fn ($q) => $q->where('is_active', true))
            ->when(($filters['status'] ?? null) === 'inactive', fn ($q) => $q->where('is_active', false))
            ->orderByDesc('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->withQueryString();

        return ProductResource::collection($products);
    }

    // GET /api/admin/products/{id}
    public function show(Product $product): ProductResource
    {
        return new ProductResource($product->load(['category', 'images', 'variants']));
    }

    // POST /api/admin/products
    public function store(ProductRequest $request): JsonResponse
    {
        $product = $this->products->create($request->validated());

        return (new ProductResource($product))->response()->setStatusCode(201);
    }

    // PUT /api/admin/products/{id}
    public function update(ProductRequest $request, Product $product): ProductResource
    {
        return new ProductResource($this->products->update($product, $request->validated()));
    }

    // DELETE /api/admin/products/{id}
    public function destroy(Product $product): JsonResponse
    {
        $this->products->delete($product);

        return response()->json(['message' => 'Produit supprimé.']);
    }

    // DELETE /api/admin/products/{id}/images/{image}
    public function destroyImage(Product $product, ProductImage $image): JsonResponse
    {
        // Empêche de supprimer l'image d'un AUTRE produit en changeant l'id dans l'URL
        abort_if($image->product_id !== $product->id, 404);

        $this->products->deleteImage($image);

        return response()->json(['message' => 'Image supprimée.']);
    }
}