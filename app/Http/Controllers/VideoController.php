<?php

namespace App\Http\Controllers;

use App\Models\Video;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class VideoController extends Controller
{
    public function index(Request $request)
    {
        $user = auth('sanctum')->user();
        $isStaff = $user && in_array($user->role, ['super_admin', 'admin', 'manager']);

        $videos = Video::when(!$isStaff, function ($query) {
            $query->where('is_active', true);
        })->latest()->get();

        return response()->json(['data' => $videos]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'video_file' => 'required|mimetypes:video/mp4,video/webm,video/ogg,video/quicktime|max:102400',
            'is_active' => 'boolean'
        ]);

        $path = $request->file('video_file')->store('videos', 'public');

        $video = Video::create([
            'title' => $request->title,
            'description' => $request->description,
            'video_path' => $path,
            'is_active' => $request->is_active ?? true,
        ]);

        return response()->json(['message' => 'Video created successfully', 'data' => $video], 201);
    }

    public function update(Request $request, $id)
    {
        $video = Video::findOrFail($id);

        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_active' => 'boolean'
        ]);

        $video->title = $request->title;
        $video->description = $request->description;
        $video->is_active = $request->is_active ?? $video->is_active;

        if ($request->hasFile('video_file')) {
            $request->validate([
                'video_file' => 'mimetypes:video/mp4,video/webm,video/ogg,video/quicktime|max:102400',
            ]);

            if (Storage::disk('public')->exists($video->video_path)) {
                Storage::disk('public')->delete($video->video_path);
            }

            $path = $request->file('video_file')->store('videos', 'public');
            $video->video_path = $path;
        }

        $video->save();

        return response()->json(['message' => 'Video updated successfully', 'data' => $video]);
    }

    public function destroy($id)
    {
        $video = Video::findOrFail($id);

        if (Storage::disk('public')->exists($video->video_path)) {
            Storage::disk('public')->delete($video->video_path);
        }

        $video->delete();

        return response()->json(['message' => 'Video deleted successfully']);
    }
}
