<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\CategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Support\ImageStorage;
use App\Support\Slug;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\ValidationException;

class AdminCategoryController extends Controller
{
    // GET /api/admin/categories : toutes les catégories, actives ou non
    public function index(): AnonymousResourceCollection
    {
        return CategoryResource::collection(
            Category::withCount('products')->orderBy('id')->get()
        );
    }

    // POST /api/admin/categories
    public function store(CategoryRequest $request): JsonResponse
    {
        $data = $request->validated();

        $category = Category::create([
            'name'        => $data['name'],
            'slug'        => Slug::unique(Category::class, $data['name']),
            'description' => $data['description'] ?? null,
            'image'       => $request->hasFile('image') ? ImageStorage::store($request->file('image'), 'categories') : null,
            'is_active'   => $data['is_active'] ?? true,
        ]);

        return (new CategoryResource($category))->response()->setStatusCode(201);
    }

    // PUT /api/admin/categories/{id}
    public function update(CategoryRequest $request, Category $category): CategoryResource
    {
        $data = $request->validated();

        // Le slug ne change jamais : les routes React /category/pantalons en dépendent
        $attributes = [
            'name'        => $data['name'],
            'description' => $data['description'] ?? null,
            'is_active'   => $data['is_active'] ?? $category->is_active,
        ];

        if ($request->hasFile('image')) {
            ImageStorage::delete($category->image);
            $attributes['image'] = ImageStorage::store($request->file('image'), 'categories');
        }

        $category->update($attributes);

        return new CategoryResource($category->loadCount('products'));
    }

    // DELETE /api/admin/categories/{id}
    public function destroy(Category $category): JsonResponse
    {
        if ($category->products()->exists()) {
            throw ValidationException::withMessages([
                'category' => ['Impossible de supprimer une catégorie qui contient des produits. Désactivez-la plutôt.'],
            ]);
        }

        ImageStorage::delete($category->image);
        $category->delete();

        return response()->json(['message' => 'Catégorie supprimée.']);
    }
}