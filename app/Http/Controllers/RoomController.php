<?php

namespace App\Http\Controllers;

use App\Models\Room;
use Illuminate\Http\Request;

class RoomController extends Controller
{
    public function index(Request $request)
    {
        $limit = $request->query('limit');
        $query = Room::with(['images', 'bookings' => function ($q) {
            $q->where('status', 'confirmed');
        }]);

        if ($limit) {
            $rooms = $query->limit((int)$limit)->get();
        } else {
            $rooms = $query->get();
        }

        return response()->json([
            'data' => $rooms
        ]);
    }

    public function show($id)
    {
        $room = Room::with(['images', 'bookings' => function ($q) {
            $q->where('status', 'confirmed');
        }])->findOrFail($id);
        
        return response()->json([
            'data' => $room
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'price_per_night' => 'required|numeric|min:1',
            'capacity' => 'required|integer|min:1',
            'description' => 'required|string',
            'status' => 'required|string|in:available,booked,maintenance',
        ]);

        $room = Room::create($validated);

        return response()->json([
            'message' => 'Room created successfully',
            'data' => $room
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $room = Room::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'type' => 'sometimes|required|string|max:255',
            'price_per_night' => 'sometimes|required|numeric|min:1',
            'capacity' => 'sometimes|required|integer|min:1',
            'description' => 'sometimes|required|string',
            'status' => 'sometimes|required|string|in:available,booked,maintenance',
        ]);

        $room->update($validated);

        return response()->json([
            'message' => 'Room updated successfully',
            'data' => $room
        ]);
    }

    public function destroy($id)
    {
        $room = Room::findOrFail($id);
        
        // Delete associated images from storage first (handled by an observer or directly here)
        // For simplicity, we just delete the database record, and cascade delete should handle relation
        $room->delete();

        return response()->json([
            'message' => 'Room deleted successfully'
        ], 200);
    }
}
