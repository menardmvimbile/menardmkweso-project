<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class StaffMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $allowedRoles = ['super_admin', 'admin', 'manager', 'accountant', 'cashier'];

        if ($user && in_array($user->role, $allowedRoles)) {
            return $next($request);
        }

        return response()->json(['message' => 'Unauthorized. Staff access required.'], 403);
    }
}
