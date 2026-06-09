<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Room;
use App\Models\News;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(SettingsSeeder::class);

        // Super Admin user
        User::create([
            'name' => 'Super Administrator',
            'email' => 'superadmin@lodge.com',
            'password' => 'password',
            'role' => 'super_admin',
        ]);

        // Admin user
        User::create([
            'name' => 'Hotel Administrator',
            'email' => 'admin@lodge.com',
            'password' => 'password',
            'role' => 'admin',
        ]);

        // Sample Rooms
        $rooms = [
            [
                'name' => 'Deluxe King Room',
                'type' => 'Deluxe',
                'price_per_night' => 150.00,
                'capacity' => 2,
                'description' => 'Experience ultimate comfort in this spacious king room featuring premium bedding, a luxury en-suite bathroom, and beautiful city views. Perfect for couples or single business travelers.',
                'status' => 'available'
            ],
            [
                'name' => 'Executive Suite',
                'type' => 'Executive Suite',
                'price_per_night' => 350.00,
                'capacity' => 4,
                'description' => 'Our Executive Suite offers a separate living area, premium amenities, complimentary minibar, and exclusive access to the executive lounge. Ideal for families or those seeking extra space.',
                'status' => 'available'
            ],
            [
                'name' => 'Presidential Suite',
                'type' => 'Presidential Suite',
                'price_per_night' => 850.00,
                'capacity' => 4,
                'description' => 'The peak of luxury. This suite features panoramic views, a private dining room, a jacuzzi, and 24/7 dedicated butler service.',
                'status' => 'available'
            ],
            [
                'name' => 'Standard Double',
                'type' => 'Standard',
                'price_per_night' => 95.00,
                'capacity' => 2,
                'description' => 'A cozy, well-appointed room with all essential amenities, providing a highly comfortable stay at a great value.',
                'status' => 'available'
            ]
        ];

        foreach ($rooms as $room) {
            Room::create($room);
        }

        // Sample News
        News::create([
            'title' => 'Lodge Executive Hotel Wins Hospitality Award 2026',
            'excerpt' => 'We are thrilled to announce that we have been recognized as the best luxury hotel in the city.',
            'content' => '<p>We are thrilled to announce that Lodge Executive Hotel has won the prestigious 2026 Hospitality Excellence Award.</p><p>This achievement is a testament to our ongoing commitment to providing an unparalleled experience for every guest that walks through our doors.</p>',
            'published_at' => now(),
        ]);
        
        News::create([
            'title' => 'Grand Opening of Our New Rooftop Spa',
            'excerpt' => 'Relax and rejuvenate at our new state-of-the-art rooftop spa facility.',
            'content' => '<p>Guests can now enjoy exclusive access to our brand new rooftop spa, featuring panoramic views, massage therapies, and relaxing saunas.</p><ul><li>Therapeutic Massage</li><li>Hot Stone Spa</li><li>Steam Rooms</li></ul>',
            'published_at' => now()->subDays(5),
        ]);
    }
}
