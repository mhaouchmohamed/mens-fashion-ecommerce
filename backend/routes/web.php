<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\SeoController;


Route::get('/', function () {
    return view('welcome');
});

Route::get('share/product/{slug}', [SeoController::class, 'product']);
Route::get('sitemap.xml', [SeoController::class, 'sitemap']);
