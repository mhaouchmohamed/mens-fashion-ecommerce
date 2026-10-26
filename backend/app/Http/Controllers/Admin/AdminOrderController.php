<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateOrderStatusRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class AdminOrderController extends Controller
{
    public function __construct(private OrderService $orders)
    {
    }

    // GET /api/admin/orders
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'status'   => ['nullable', Rule::in(Order::STATUSES)],
            'q'        => ['nullable', 'string', 'min:2', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $orders = Order::query()
            ->withCount('items') // nombre d'articles, sans charger les lignes
            ->withStatus($filters['status'] ?? null)
            ->when(! empty($filters['q']), fn ($query) => $query->search($filters['q']))
            ->orderByDesc('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->withQueryString();

        // Compteurs par statut (indépendants des filtres) pour les onglets de la page
        $counts = Order::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $summary = ['all' => (int) $counts->sum()];
        foreach (Order::STATUSES as $status) {
            $summary[$status] = (int) ($counts[$status] ?? 0);
        }

        return OrderResource::collection($orders)->additional(['summary' => $summary]);
    }

    // GET /api/admin/orders/{id}
    public function show(Order $order): OrderResource
    {
        return new OrderResource($order->load('items'));
    }

    // PATCH /api/admin/orders/{id}/status
    public function updateStatus(UpdateOrderStatusRequest $request, Order $order): OrderResource
    {
        return new OrderResource(
            $this->orders->updateStatus($order, $request->validated('status'))
        );
    }
}