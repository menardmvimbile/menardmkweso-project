<?php

namespace App\Http\Controllers;

use App\Models\News;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class NewsController extends Controller
{
    public function index(Request $request)
    {
        $limit = $request->query('limit');
        $query = News::orderBy('published_at', 'desc');

        if ($limit) {
            $news = $query->limit((int)$limit)->get();
        } else {
            $news = $query->get();
        }

        return response()->json([
            'data' => $news
        ]);
    }

    public function show($slug)
    {
        $news = News::where('slug', $slug)->orWhere('id', $slug)->firstOrFail();
        
        return response()->json([
            'data' => $news
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'excerpt' => 'nullable|string',
            'content' => 'required|string',
            'published_at' => 'nullable|date',
            'cover_image' => 'nullable|image|max:2048'
        ]);

        if ($request->hasFile('cover_image')) {
            $validated['cover_image'] = $request->file('cover_image')->store('news', 'public');
        }

        if (empty($validated['published_at'])) {
            $validated['published_at'] = now();
        }

        $news = News::create($validated);

        return response()->json([
            'message' => 'Article created successfully',
            'data' => $news
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $news = News::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'excerpt' => 'nullable|string',
            'content' => 'sometimes|required|string',
            'published_at' => 'nullable|date',
            'cover_image' => 'nullable|image|max:2048'
        ]);

        if ($request->hasFile('cover_image')) {
            if ($news->cover_image) {
                Storage::disk('public')->delete($news->cover_image);
            }
            $validated['cover_image'] = $request->file('cover_image')->store('news', 'public');
        }

        $news->update($validated);

        return response()->json([
            'message' => 'Article updated successfully',
            'data' => $news
        ]);
    }

    public function destroy($id)
    {
        $news = News::findOrFail($id);
        
        if ($news->cover_image) {
            Storage::disk('public')->delete($news->cover_image);
        }
        
        $news->delete();

        return response()->json([
            'message' => 'Article deleted successfully'
        ]);
    }
}
