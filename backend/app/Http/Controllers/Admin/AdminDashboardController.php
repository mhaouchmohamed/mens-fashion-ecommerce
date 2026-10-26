<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Support\StockStatus;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;

class AdminDashboardController extends Controller
{
    private const CHART_DAYS = 14; // nombre de jours des graphiques

    // GET /api/admin/dashboard
    public function index(): JsonResponse
    {
        $threshold = (int) config('shop.low_stock_threshold');

        // Nombre de commandes par statut : une seule requête
        $counts = Order::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $count = fn (string $status) => (int) ($counts[$status] ?? 0);

        $stats = [
            'total_products'     => Product::count(),
            'total_orders'       => (int) $counts->sum(),
            'pending_orders'     => $count(Order::STATUS_PENDING),
            'confirmed_orders'   => $count(Order::STATUS_CONFIRMED),
            'delivered_orders'   => $count(Order::STATUS_DELIVERED),
            'cancelled_orders'   => $count(Order::STATUS_CANCELLED),
            // Chiffre d'affaires = commandes livrées (argent réellement encaissé)
            'revenue'            => (float) Order::where('status', Order::STATUS_DELIVERED)->sum('total'),
            'low_stock_products' => Product::stockStatus(StockStatus::LOW)->count(),
            'out_of_stock'       => Product::stockStatus(StockStatus::OUT)->count(),
        ];

        $sales = [
            'today' => $this->salesSince(now()->startOfDay()),
            'week'  => $this->salesSince(now()->startOfWeek()), // la semaine commence le lundi
            'month' => $this->salesSince(now()->startOfMonth()),
            'year'  => $this->salesSince(now()->startOfYear()),
        ];

        $topProducts = OrderItem::query()
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->where('orders.status', '!=', Order::STATUS_CANCELLED)
            ->selectRaw('order_items.product_name as name, SUM(order_items.quantity) as quantity, SUM(order_items.subtotal) as revenue')
            ->groupBy('order_items.product_name')
            ->orderByDesc('quantity')
            ->limit(5)
            ->get()
            ->map(fn ($row) => [
                'name'     => $row->name,
                'quantity' => (int) $row->quantity,
                'revenue'  => (float) $row->revenue,
            ]);

        // Produits à surveiller : ruptures et stocks faibles, les plus bas d'abord
        $lowStock = Product::query()
            ->where('stock', '<=', $threshold)
            ->orderBy('stock')
            ->orderBy('id')
            ->limit(5)
            ->get(['id', 'name', 'reference', 'stock'])
            ->map(fn ($product) => [
                'id'           => $product->id,
                'name'         => $product->name,
                'reference'    => $product->reference,
                'stock'        => $product->stock,
                'stock_status' => StockStatus::for($product->stock),
            ]);

        $recentOrders = Order::query()->withCount('items')->latest('id')->limit(5)->get();

        return response()->json([
            'data' => [
                'stats'         => $stats,
                'sales'         => $sales,
                'daily'         => $this->dailySales(),
                'top_products'  => $topProducts,
                'low_stock'     => $lowStock,
                'recent_orders' => OrderResource::collection($recentOrders)->resolve(),
            ],
        ]);
    }

    // Commandes non annulées depuis une date : nombre et montant
    private function salesSince(Carbon $from): array
    {
        $row = Order::query()
            ->where('status', '!=', Order::STATUS_CANCELLED)
            ->where('created_at', '>=', $from)
            ->selectRaw('COUNT(*) as orders, COALESCE(SUM(total), 0) as amount')
            ->first();

        return [
            'orders' => (int) $row->orders,
            'amount' => (float) $row->amount,
        ];
    }

    // Ventes des 14 derniers jours. Les jours sans commande sont remplis avec 0
    // (sinon le graphique aurait des trous).
    private function dailySales(): array
    {
        $start = now()->subDays(self::CHART_DAYS - 1)->startOfDay();

        $rows = Order::query()
            ->where('status', '!=', Order::STATUS_CANCELLED)
            ->where('created_at', '>=', $start)
            ->selectRaw('DATE(created_at) as day, COUNT(*) as orders, SUM(total) as amount')
            ->groupBy('day')
            ->get()
            ->keyBy('day');

        return collect(range(0, self::CHART_DAYS - 1))->map(function (int $i) use ($start, $rows) {
            $date = $start->copy()->addDays($i);
            $row  = $rows->get($date->toDateString());

            return [
                'date'   => $date->toDateString(),
                'label'  => $date->format('d/m'),
                'orders' => (int) ($row->orders ?? 0),
                'amount' => (float) ($row->amount ?? 0),
            ];
        })->all();
    }
}