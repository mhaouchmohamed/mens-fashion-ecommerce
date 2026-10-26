<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\CategoryController;
use App\Http\Controllers\API\OrderController;
use App\Http\Controllers\Admin\AdminAuthController;
use App\Http\Controllers\Admin\AdminCategoryController;
use App\Http\Controllers\Admin\AdminProductController;
use App\Http\Controllers\Admin\AdminInventoryController;
use App\Http\Controllers\Admin\AdminOrderController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminSettingsController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::prefix('products')
    ->controller(ProductController::class)
    ->group(function () {
        Route::get('/', 'index');
        Route::get('featured', 'featured');
        Route::get('filters', 'filters'); // NOUVEAU
        Route::get('search', 'search');
        Route::get('category/{slug}', 'category');
        Route::get('{slug}', 'show');
    });

// ----- Routes publiques : catégories -----
Route::prefix('categories')->controller(CategoryController::class)->group(function () {
    Route::get('/', 'index');
    Route::get('{slug}', 'show');
});  

// ----- Routes publiques : commandes -----
// throttle:10,1 = maximum 10 commandes par minute et par IP (anti-spam)
Route::post('orders', [OrderController::class, 'store'])->middleware('throttle:10,1');

// ----- Administration -----
Route::prefix('admin')->group(function () {
    // throttle:5,1 = maximum 5 tentatives de connexion par minute et par IP (anti brute-force)
    Route::post('login', [AdminAuthController::class, 'login'])->middleware('throttle:5,1');

    // Tout ce qui est dans ce groupe exige un token valide ET le rôle admin.
    // Les futures routes admin (produits, commandes...) iront ici.
    Route::middleware(['auth:sanctum', 'admin'])->group(function () {
        Route::post('logout', [AdminAuthController::class, 'logout']);
        Route::get('me', [AdminAuthController::class, 'me']);
            Route::get('dashboard', [AdminDashboardController::class, 'index']);

            // Paramètres
    Route::get('settings', [AdminSettingsController::class, 'show']);
    Route::put('password', [AdminSettingsController::class, 'updatePassword'])->middleware('throttle:5,1');

        // Commandes
        Route::get('orders', [AdminOrderController::class, 'index']);
        Route::get('orders/{order}', [AdminOrderController::class, 'show']);
        Route::patch('orders/{order}/status', [AdminOrderController::class, 'updateStatus']);
    });
});


// ----- Administration : catégories et produits -----
Route::prefix('admin')
    ->middleware(['auth:sanctum', 'admin'])
    ->group(function () {

        // Catégories
        Route::get('categories', [AdminCategoryController::class, 'index']);
        Route::post('categories', [AdminCategoryController::class, 'store']);
        Route::put('categories/{category:id}', [AdminCategoryController::class, 'update']);
        Route::delete('categories/{category:id}', [AdminCategoryController::class, 'destroy']);

        // Produits
        Route::get('products', [AdminProductController::class, 'index']);
        Route::post('products', [AdminProductController::class, 'store']);
        Route::get('products/{product:id}', [AdminProductController::class, 'show']);
        Route::put('products/{product:id}', [AdminProductController::class, 'update']);
        Route::delete('products/{product:id}', [AdminProductController::class, 'destroy']);
        Route::delete('products/{product:id}/images/{image}', [AdminProductController::class, 'destroyImage']);

        // Inventaire
Route::get('inventory', [AdminInventoryController::class, 'index']);
Route::patch('inventory/products/{product:id}', [AdminInventoryController::class, 'updateProduct']);
Route::patch('inventory/variants/{variant}', [AdminInventoryController::class, 'updateVariant']);



    });

    