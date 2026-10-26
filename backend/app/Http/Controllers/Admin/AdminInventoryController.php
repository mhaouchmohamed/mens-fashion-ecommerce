<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateStockRequest;
use App\Http\Resources\InventoryResource;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Services\InventoryService;
use App\Support\StockStatus;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Arr;
use Illuminate\Validation\Rule;

class AdminInventoryController extends Controller
{
    public function __construct(private InventoryService $inventory)
    {
    }

    // GET /api/admin/inventory
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'q'        => ['nullable', 'string', 'min:2', 'max:100'],
            'category' => ['nullable', 'string', 'exists:categories,slug'],
            'status'   => ['nullable', Rule::in(StockStatus::ALL)],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $products = Product::query()
            ->with(['category', 'variants'])
            ->applyFilters(Arr::only($filters, ['q', 'category']))
            ->stockStatus($filters['status'] ?? null)
            ->orderBy('stock')   // les ruptures et stocks faibles en premier
            ->orderBy('id')
            ->paginate((int) ($filters['per_page'] ?? 20))
            ->withQueryString();

        return InventoryResource::collection($products)->additional([
            // Compteurs globaux (indépendants des filtres) pour les petites cartes en haut de la page
            'summary' => [
                'total'        => Product::count(),
                'in_stock'     => Product::stockStatus(StockStatus::IN_STOCK)->count(),
                'low_stock'    => Product::stockStatus(StockStatus::LOW)->count(),
                'out_of_stock' => Product::stockStatus(StockStatus::OUT)->count(),
            ],
        ]);
    }

    // PATCH /api/admin/inventory/products/{id}
    public function updateProduct(UpdateStockRequest $request, Product $product): InventoryResource
    {
        $product = $this->inventory->setProductStock($product, $request->validated('stock'));

        return new InventoryResource($product->load(['category', 'variants']));
    }

    // PATCH /api/admin/inventory/variants/{id}
    // On renvoie le PRODUIT complet : React met à jour la ligne (variante + stock total) en une fois
    public function updateVariant(UpdateStockRequest $request, ProductVariant $variant): InventoryResource
    {
        $product = $this->inventory->setVariantStock($variant, $request->validated('stock'));

        return new InventoryResource($product->load(['category', 'variants']));
    }
}