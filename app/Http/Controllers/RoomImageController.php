<?php

namespace App\Http\Controllers;

use App\Models\Room;
use App\Models\RoomImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class RoomImageController extends Controller
{
    public function store(Request $request, $roomId)
    {
        $room = Room::findOrFail($roomId);

        $request->validate([
            'images.*' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:2048'
        ]);

        $images = [];

        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $file) {
                $path = $file->store('rooms', 'public');
                
                // Is this the first image? Let's make it primary if no primary exists
                $hasPrimary = $room->images()->where('is_primary', true)->exists();
                
                $images[] = $room->images()->create([
                    'image_path' => $path,
                    'is_primary' => !$hasPrimary && empty($images)
                ]);
            }
        }

        return response()->json([
            'message' => 'Images uploaded successfully',
            'data' => $images
        ], 201);
    }

    public function setPrimary($roomId, $imageId)
    {
        $room = Room::findOrFail($roomId);
        $image = $room->images()->findOrFail($imageId);

        // Reset all to not primary
        $room->images()->update(['is_primary' => false]);
        
        // Set this one as primary
        $image->update(['is_primary' => true]);

        return response()->json([
            'message' => 'Primary image set'
        ]);
    }

    public function destroy($roomId, $imageId)
    {
        $room = Room::findOrFail($roomId);
        $image = $room->images()->findOrFail($imageId);

        // Delete from storage
        Storage::disk('public')->delete($image->image_path);
        
        $image->delete();

        return response()->json([
            'message' => 'Image deleted successfully'
        ]);
    }
}
