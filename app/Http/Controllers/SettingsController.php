<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SettingsController extends Controller
{
    public function index()
    {
        $settings = Setting::all()->keyBy('key')->map->value;
        return response()->json(['data' => $settings]);
    }

    public function update(Request $request)
    {
        $user = $request->user();
        if ($request->has('website_maintenance_mode') || $request->has('website_maintenance_message')) {
            if (!$user || $user->role !== 'super_admin') {
                return response()->json([
                    'message' => 'Unauthorized. Only Super Admin is allowed to switch off or switch on the website or set maintenance messages.'
                ], 403);
            }
        }

        $fileKeys = ['hero_bg_image', 'about_us_image', 'rooms_section_bg_image', 'news_section_bg_image', 'promo_video'];
        $data = $request->except($fileKeys);

        foreach ($data as $key => $value) {
            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'type' => 'text']
            );
        }

        if ($request->hasFile('promo_video')) {
            $request->validate([
                'promo_video' => 'mimetypes:video/mp4,video/webm,video/ogg,video/quicktime|max:102400'
            ]);

            $path = $request->file('promo_video')->store('settings', 'public');
            
            $setting = Setting::where('key', 'promo_video')->first();
            if ($setting && $setting->value && Storage::disk('public')->exists($setting->value)) {
                Storage::disk('public')->delete($setting->value);
            }

            Setting::updateOrCreate(
                ['key' => 'promo_video'],
                ['value' => $path, 'type' => 'video']
            );
        }

        if ($request->hasFile('hero_bg_image')) {
            $request->validate([
                'hero_bg_image' => 'image|mimes:jpeg,png,jpg,gif,webp|max:4096'
            ]);

            $path = $request->file('hero_bg_image')->store('settings', 'public');
            
            $setting = Setting::where('key', 'hero_bg_image')->first();
            if ($setting && $setting->value && Storage::disk('public')->exists($setting->value)) {
                Storage::disk('public')->delete($setting->value);
            }

            Setting::updateOrCreate(
                ['key' => 'hero_bg_image'],
                ['value' => $path, 'type' => 'image']
            );
        }

        if ($request->hasFile('about_us_image')) {
            $request->validate([
                'about_us_image' => 'image|mimes:jpeg,png,jpg,gif,webp|max:4096'
            ]);

            $path = $request->file('about_us_image')->store('settings', 'public');
            
            $setting = Setting::where('key', 'about_us_image')->first();
            if ($setting && $setting->value && Storage::disk('public')->exists($setting->value)) {
                Storage::disk('public')->delete($setting->value);
            }

            Setting::updateOrCreate(
                ['key' => 'about_us_image'],
                ['value' => $path, 'type' => 'image']
            );
        }

        foreach (['rooms_section_bg_image', 'news_section_bg_image'] as $imgKey) {
            if ($request->hasFile($imgKey)) {
                $request->validate([
                    $imgKey => 'image|mimes:jpeg,png,jpg,gif,webp|max:4096'
                ]);

                $path = $request->file($imgKey)->store('settings', 'public');

                $setting = Setting::where('key', $imgKey)->first();
                if ($setting && $setting->value && Storage::disk('public')->exists($setting->value)) {
                    Storage::disk('public')->delete($setting->value);
                }

                Setting::updateOrCreate(
                    ['key' => $imgKey],
                    ['value' => $path, 'type' => 'image']
                );
            }
        }

        return response()->json(['message' => 'Settings updated successfully']);
    }
}
