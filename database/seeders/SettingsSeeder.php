<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Setting;

class SettingsSeeder extends Seeder
{
    public function run(): void
    {
        $defaults = [
            ['key' => 'contact_address', 'value' => '18 Kilole Rd/Barabara ya Kilole, Korogwe Mjini', 'type' => 'text'],
            ['key' => 'contact_phone',   'value' => '+255 719053894',                                  'type' => 'text'],
            ['key' => 'contact_email',   'value' => 'info@mangolodge.com',                             'type' => 'text'],
            ['key' => 'hero_bg_image',   'value' => null,                                              'type' => 'image'],
            ['key' => 'social_instagram', 'value' => 'https://www.instagram.com/mango_executive_lodge', 'type' => 'text'],
            ['key' => 'social_facebook',  'value' => 'https://www.facebook.com/mango_executive_lodge',  'type' => 'text'],
            ['key' => 'social_whatsapp',  'value' => 'https://wa.me/255719053894',                      'type' => 'text'],
            ['key' => 'social_twitter',   'value' => 'https://x.com/mango_lodge',                       'type' => 'text'],
            ['key' => 'social_youtube',   'value' => 'https://www.youtube.com/@mango_executive_lodge',  'type' => 'text'],
            ['key' => 'social_tiktok',    'value' => 'https://www.tiktok.com/@mango_executive_lodge',   'type' => 'text'],
        ];

        foreach ($defaults as $setting) {
            Setting::updateOrCreate(
                ['key' => $setting['key']],
                ['value' => $setting['value'], 'type' => $setting['type']]
            );
        }
    }
}
