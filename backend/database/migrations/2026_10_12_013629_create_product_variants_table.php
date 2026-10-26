<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_variants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->string('size')->nullable();   // S, M, L, 42, 43...
            $table->string('color')->nullable();  // Noir, Blanc...
            $table->unsignedInteger('stock')->default(0);
            $table->decimal('additional_price', 10, 2)->default(0);
            $table->timestamps();

            // Empêche d'avoir deux fois "Jacket Noir / M"
            $table->unique(['product_id', 'size', 'color']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_variants');
    }
};