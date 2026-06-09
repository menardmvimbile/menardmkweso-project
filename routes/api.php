<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\RoomController;
use App\Http\Controllers\RoomImageController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\NewsController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\VideoController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public auth routes
Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:login');
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:login');

// Public read-only routes
Route::get('/rooms', [RoomController::class, 'index']);
Route::get('/rooms/{id}', [RoomController::class, 'show']);

Route::get('/news', [NewsController::class, 'index']);
Route::get('/news/{slug}', [NewsController::class, 'show']);

Route::get('/videos', [VideoController::class, 'index']);

Route::get('/settings', [SettingsController::class, 'index']);

Route::post('/bookings', [BookingController::class, 'store']); // Public booking submission

// Visitor Tracking
Route::post('/visitors/increment', function () {
    $setting = \App\Models\Setting::firstOrCreate(
        ['key' => 'website_visitor_count'],
        ['value' => '0', 'type' => 'text']
    );
    $count = (int)$setting->value + 1;
    $setting->value = (string)$count;
    $setting->save();
    return response()->json(['count' => $count]);
});
Route::get('/visitors/count', function () {
    $setting = \App\Models\Setting::where('key', 'website_visitor_count')->first();
    $count = $setting ? (int)$setting->value : 0;
    return response()->json(['count' => $count]);
});

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/change-password', [AuthController::class, 'changePassword']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
    
    // Staff routes (Admin, Manager, Accountant)
    Route::middleware('staff')->group(function () {
        Route::post('/rooms', [RoomController::class, 'store']);
        Route::put('/rooms/{id}', [RoomController::class, 'update']);
        Route::delete('/rooms/{id}', [RoomController::class, 'destroy']);
        
        Route::post('/rooms/{roomId}/images', [RoomImageController::class, 'store']);
        Route::put('/rooms/{roomId}/images/{imageId}/primary', [RoomImageController::class, 'setPrimary']);
        Route::delete('/rooms/{roomId}/images/{imageId}', [RoomImageController::class, 'destroy']);
        
        Route::post('/news', [NewsController::class, 'store']);
        Route::put('/news/{id}', [NewsController::class, 'update']);
        Route::delete('/news/{id}', [NewsController::class, 'destroy']);
        
        Route::post('/videos', [VideoController::class, 'store']);
        Route::post('/videos/{id}', [VideoController::class, 'update']); // Using POST instead of PUT because of multipart/form-data
        Route::delete('/videos/{id}', [VideoController::class, 'destroy']);
        
        Route::get('/bookings', [BookingController::class, 'index']);
        Route::put('/bookings/{id}/status', [BookingController::class, 'updateStatus']);

        Route::get('/payments', [\App\Http\Controllers\PaymentController::class, 'index']);
        Route::post('/payments', [\App\Http\Controllers\PaymentController::class, 'store']);
        Route::get('/payments/{id}/receipt', [\App\Http\Controllers\PaymentController::class, 'downloadReceipt']);
        
        Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
        Route::get('/reports/bookings', [\App\Http\Controllers\ReportController::class, 'bookingStats']);
        Route::get('/reports/download', [\App\Http\Controllers\ReportController::class, 'downloadPdf']);

        // Accountant Purchases Module
        Route::get('/purchases', [\App\Http\Controllers\PurchaseController::class, 'index']);
        Route::get('/purchases/download', [\App\Http\Controllers\PurchaseController::class, 'downloadPdf']);
        Route::get('/purchases/download/excel', [\App\Http\Controllers\PurchaseController::class, 'downloadExcel']);
        Route::post('/purchases', [\App\Http\Controllers\PurchaseController::class, 'store']);
        Route::put('/purchases/{id}', [\App\Http\Controllers\PurchaseController::class, 'update']);
        Route::delete('/purchases/{id}', [\App\Http\Controllers\PurchaseController::class, 'destroy']);

        // Payroll
        Route::get('/payroll', [\App\Http\Controllers\PayrollController::class, 'index']);
        Route::get('/payroll/download', [\App\Http\Controllers\PayrollController::class, 'downloadPdf']);
        Route::get('/payroll/download/excel', [\App\Http\Controllers\PayrollController::class, 'downloadExcel']);
        Route::get('/payroll/template', [\App\Http\Controllers\PayrollController::class, 'downloadTemplate']);
        Route::post('/payroll/upload', [\App\Http\Controllers\PayrollController::class, 'upload']);
        Route::post('/payroll', [\App\Http\Controllers\PayrollController::class, 'store']);
        Route::put('/payroll/{id}', [\App\Http\Controllers\PayrollController::class, 'update']);
        Route::delete('/payroll/{id}', [\App\Http\Controllers\PayrollController::class, 'destroy']);

        // Strictly Admin routes (User Management)
        Route::middleware('admin')->group(function () {
            Route::get('/users', [\App\Http\Controllers\UserController::class, 'index']);
            Route::post('/users', [\App\Http\Controllers\UserController::class, 'store']);
            Route::delete('/users/{id}', [\App\Http\Controllers\UserController::class, 'destroy']);
            Route::post('/users/{id}/reset-password', [\App\Http\Controllers\UserController::class, 'resetPassword']);
            
            Route::post('/settings', [SettingsController::class, 'update']);
        });
    });
});
