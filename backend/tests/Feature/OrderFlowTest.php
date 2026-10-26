<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OrderFlowTest extends TestCase
{
    use RefreshDatabase;

    // Un produit à 499 MAD avec une variante M / Noir
    private function productWithVariant(int $stock = 5): array
    {
        $product = Product::factory()->create(['price' => 499, 'stock' => $stock]);
        $variant = ProductVariant::factory()->create([
            'product_id'       => $product->id,
            'size'             => 'M',
            'color'            => 'Noir',
            'stock'            => $stock,
            'additional_price' => 0,
        ]);

        return [$product, $variant];
    }

    private function payload(Product $product, int $quantity, array $extra = []): array
    {
        return array_merge([
            'customer_name'  => 'Youssef El Amrani',
            'customer_phone' => '06 12 34 56 78',
            'city'           => 'Rabat',
            'region'         => 'Rabat-Salé-Kénitra',
            'address'        => '12 Rue Al Massira, Agdal',
            'items'          => [['product_id' => $product->id, 'quantity' => $quantity, 'size' => 'M', 'color' => 'Noir']],
        ], $extra);
    }

    private function admin(): User
    {
        return User::factory()->create(['role' => 'admin']);
    }

    public function test_order_is_created_and_stock_is_decremented(): void
    {
        [$product, $variant] = $this->productWithVariant(5);

        $response = $this->postJson('/api/orders', $this->payload($product, 2))->assertCreated();

        $data = $response->json('data');
        $this->assertEquals(998, $data['subtotal']);
        $this->assertEquals(30, $data['shipping_cost']); // sous 1000 MAD
        $this->assertEquals(1028, $data['total']);
        $this->assertSame('pending', $data['status']);
        $this->assertSame('cod', $data['payment_method']);

        $this->assertDatabaseHas('orders', ['customer_phone' => '0612345678']); // téléphone nettoyé
        $this->assertSame(3, $variant->fresh()->stock);
        $this->assertSame(3, $product->fresh()->stock);
    }

    public function test_client_prices_and_totals_are_ignored(): void
    {
        [$product] = $this->productWithVariant();

        $payload = $this->payload($product, 1, ['total' => 1, 'status' => 'delivered', 'payment_method' => 'card']);
        $payload['items'][0]['price'] = 1;

        $data = $this->postJson('/api/orders', $payload)->assertCreated()->json('data');

        $this->assertEquals(529, $data['total']); // 499 + 30 de livraison
        $this->assertSame('pending', $data['status']);
        $this->assertSame('cod', $data['payment_method']);
    }

    public function test_insufficient_stock_is_rejected_and_nothing_changes(): void
    {
        [$product, $variant] = $this->productWithVariant(5);

        $this->postJson('/api/orders', $this->payload($product, 6))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('items.0');

        $this->assertDatabaseCount('orders', 0);
        $this->assertSame(5, $variant->fresh()->stock);
    }

    public function test_invalid_variant_and_phone_are_rejected(): void
    {
        [$product] = $this->productWithVariant();

        $payload = $this->payload($product, 1);
        $payload['items'][0]['size'] = 'ZZ';
        $this->postJson('/api/orders', $payload)->assertUnprocessable()->assertJsonValidationErrors('items.0');

        $this->postJson('/api/orders', $this->payload($product, 1, ['customer_phone' => '12345']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('customer_phone');

        $this->postJson('/api/orders', $this->payload($product, 0))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('items.0.quantity');
    }

    public function test_inactive_products_are_hidden_and_cannot_be_ordered(): void
    {
        $product = Product::factory()->create(['is_active' => false, 'stock' => 5]);

        $this->getJson("/api/products/{$product->slug}")->assertNotFound();
        $this->getJson('/api/products')->assertOk()->assertJsonCount(0, 'data');
        $this->postJson('/api/orders', $this->payload($product, 1))->assertUnprocessable();
    }

    public function test_cancelling_restores_stock_only_once(): void
    {
        [$product, $variant] = $this->productWithVariant(5);

        $orderId = $this->postJson('/api/orders', $this->payload($product, 2))->assertCreated()->json('data.id');
        $this->assertSame(3, $variant->fresh()->stock);

        Sanctum::actingAs($this->admin(), ['admin']);

        $this->patchJson("/api/admin/orders/{$orderId}/status", ['status' => 'cancelled'])->assertOk();
        $this->assertSame(5, $variant->fresh()->stock);
        $this->assertSame(5, $product->fresh()->stock);

        // Deuxième annulation : refusée, stock inchangé
        $this->patchJson("/api/admin/orders/{$orderId}/status", ['status' => 'cancelled'])->assertUnprocessable();
        $this->assertSame(5, $variant->fresh()->stock);
    }

    public function test_workflow_forbids_skipping_steps(): void
    {
        [$product] = $this->productWithVariant();
        $orderId = $this->postJson('/api/orders', $this->payload($product, 1))->json('data.id');

        Sanctum::actingAs($this->admin(), ['admin']);

        $this->patchJson("/api/admin/orders/{$orderId}/status", ['status' => 'shipped'])->assertUnprocessable();
        $this->patchJson("/api/admin/orders/{$orderId}/status", ['status' => 'confirmed'])->assertOk();
        $this->patchJson("/api/admin/orders/{$orderId}/status", ['status' => 'nimporte'])->assertUnprocessable();
    }

    public function test_admin_routes_require_the_admin_role(): void
    {
        $this->getJson('/api/admin/orders')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create(), ['*']); // client normal
        $this->getJson('/api/admin/orders')->assertForbidden();
        $this->getJson('/api/admin/dashboard')->assertForbidden();

        Sanctum::actingAs($this->admin(), ['admin']);
        $this->getJson('/api/admin/orders')->assertOk();
    }

    public function test_admin_login(): void
    {
        User::factory()->create(['email' => 'boss@example.com', 'password' => bcrypt('Secret123!'), 'role' => 'admin']);
        User::factory()->create(['email' => 'client@example.com', 'password' => bcrypt('Secret123!')]);

        $this->postJson('/api/admin/login', ['email' => 'boss@example.com', 'password' => 'Secret123!'])
            ->assertOk()
            ->assertJsonStructure(['token', 'user' => ['id', 'email', 'role']]);

        // Mauvais mot de passe et compte non admin : même refus
        $this->postJson('/api/admin/login', ['email' => 'boss@example.com', 'password' => 'faux'])->assertUnprocessable();
        $this->postJson('/api/admin/login', ['email' => 'client@example.com', 'password' => 'Secret123!'])->assertUnprocessable();
    }
}