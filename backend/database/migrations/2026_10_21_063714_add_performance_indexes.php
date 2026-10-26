<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Dashboard : ventes par période, tri des commandes
        Schema::table('orders', fn (Blueprint $table) => $table->index('created_at'));

        // Boutique : tri et filtres par prix, statuts de stock
        Schema::table('products', function (Blueprint $table) {
            $table->index('price');
            $table->index('stock');
        });

        // Dashboard : produits les plus vendus (GROUP BY product_name)
        Schema::table('order_items', fn (Blueprint $table) => $table->index('product_name'));
    }

    public function down(): void
    {
        Schema::table('orders', fn (Blueprint $table) => $table->dropIndex(['created_at']));
        Schema::table('products', function (Blueprint $table) {
            $table->dropIndex(['price']);
            $table->dropIndex(['stock']);
        });
        Schema::table('order_items', fn (Blueprint $table) => $table->dropIndex(['product_name']));
    }
};