<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Support\StockStatus;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id', 'name', 'slug', 'reference', 'description',
        'price', 'old_price', 'stock', 'main_image',
        'is_active', 'is_featured',
    ];

    protected $casts = [
        'price'       => 'decimal:2',
        'old_price'   => 'decimal:2',
        'stock'       => 'integer',
        'is_active'   => 'boolean',
        'is_featured' => 'boolean',
    ];

    /* ---------- Relations ---------- */

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }

    // NOUVEAU : sert à calculer les produits les plus vendus
    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    /* ---------- Scopes ---------- */

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    // NOUVEAU : produit visible côté client = produit actif ET catégorie active
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_active', true)
            ->whereHas('category', fn (Builder $q) => $q->where('is_active', true));
    }

    // NOUVEAU : tous les filtres de la boutique au même endroit
    public function scopeApplyFilters(Builder $query, array $filters): Builder
    {
        return $query
            ->when(! empty($filters['category']), fn (Builder $q) =>
                $q->whereHas('category', fn (Builder $c) => $c->where('slug', $filters['category'])))

            ->when(! empty($filters['q']), fn (Builder $q) => $q->search($filters['q']))

            ->when(isset($filters['min_price']), fn (Builder $q) =>
                $q->where('price', '>=', $filters['min_price']))

            ->when(isset($filters['max_price']), fn (Builder $q) =>
                $q->where('price', '<=', $filters['max_price']))

            // Taille et couleur dans le MÊME whereHas : on cherche une variante
            // qui a à la fois cette taille ET cette couleur ET du stock.
            ->when(! empty($filters['size']) || ! empty($filters['color']), fn (Builder $q) =>
                $q->whereHas('variants', function (Builder $v) use ($filters) {
                    $v->where('stock', '>', 0)
                        ->when(! empty($filters['size']), fn (Builder $x) => $x->where('size', $filters['size']))
                        ->when(! empty($filters['color']), fn (Builder $x) => $x->where('color', $filters['color']));
                }))

            ->when(! empty($filters['in_stock']), fn (Builder $q) =>
                $q->where('stock', '>', 0))

            ->when(! empty($filters['on_sale']), fn (Builder $q) =>
                $q->whereNotNull('old_price')->whereColumn('old_price', '>', 'price'));
    }

    // NOUVEAU : recherche par nom, référence, catégorie ou couleur.
    // "jacket noir" = chaque mot doit être trouvé quelque part.
    public function scopeSearch(Builder $query, string $term): Builder
    {
        $words = array_filter(preg_split('/\s+/', trim($term)));

        foreach ($words as $word) {
            // On neutralise % et _ pour qu'ils ne soient pas des jokers SQL
            $like = '%' . addcslashes($word, '%_\\') . '%';

            $query->where(function (Builder $q) use ($like) {
                $q->where('name', 'like', $like)
                    ->orWhere('reference', 'like', $like)
                    ->orWhereHas('category', fn (Builder $c) => $c->where('name', 'like', $like))
                    ->orWhereHas('variants', fn (Builder $v) => $v->where('color', 'like', $like));
            });
        }

        return $query;
    }

    // NOUVEAU : tri
    public function scopeApplySort(Builder $query, ?string $sort): Builder
    {
        $query = match ($sort) {
            'price_asc'  => $query->orderBy('price'),
            'price_desc' => $query->orderByDesc('price'),
            'popular'    => $query
                ->withSum('orderItems as sold_count', 'quantity')
                ->orderByRaw('COALESCE(sold_count, 0) DESC')
                ->orderByDesc('is_featured'),
            default      => $query->orderByDesc('created_at'), // 'latest'
        };

        // Départage les égalités : indispensable pour une pagination stable
        return $query->orderByDesc('id');
    }

        // Product::stockStatus('low_stock')->get() : filtre par statut de stock
    public function scopeStockStatus(Builder $query, ?string $status): Builder
    {
        $threshold = (int) config('shop.low_stock_threshold');

        return match ($status) {
            StockStatus::OUT      => $query->where('stock', '<=', 0),
            StockStatus::LOW      => $query->where('stock', '>', 0)->where('stock', '<=', $threshold),
            StockStatus::IN_STOCK => $query->where('stock', '>', $threshold),
            default               => $query,
        };
    }

    /* ---------- Attributs calculés ---------- */

    public function getIsOnSaleAttribute(): bool
    {
        return $this->old_price !== null && $this->old_price > $this->price;
    }

    public function getDiscountPercentAttribute(): int
    {
        if (! $this->is_on_sale) {
            return 0;
        }

        return (int) round((($this->old_price - $this->price) / $this->old_price) * 100);
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}