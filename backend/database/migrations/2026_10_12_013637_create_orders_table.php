<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number')->unique();
            $table->string('customer_name');
            $table->string('customer_phone');
            $table->string('customer_email')->nullable();
            $table->string('city');
            $table->string('region');
            $table->text('address');
            $table->text('note')->nullable();
            $table->decimal('subtotal', 10, 2);
            $table->decimal('shipping_cost', 10, 2)->default(0);
            $table->decimal('total', 10, 2);
            $table->string('payment_method')->default('cod');
            // pending, confirmed, preparing, shipped, delivered, cancelled
            $table->string('status')->default('pending')->index();
            $table->timestamps();

            $table->index('customer_phone'); // recherche admin par téléphone
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};