<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class BotFightMode
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Bot filtering is a production concern. In local development it only
        // gets in the way of dev tooling (headless browsers, API clients, etc.).
        if (app()->environment('local')) {
            return $next($request);
        }

        $userAgent = strtolower($request->header('User-Agent', ''));

        // Block empty User-Agent
        if (empty($userAgent)) {
            return response()->json(['error' => 'Bot activity detected: Missing User-Agent'], 403);
        }

        // Block headless browsers and common bots
        $badAgents = [
            'sqlmap', 'nikto', 'nmap', 'python-requests', 'libwww-perl',
            'headlesschrome', 'phantomjs', 'puppeteer', 'selenium', 'nightmare',
            'postmanruntime', 'bot', 'crawl', 'spider', 'slurp'
        ];

        foreach ($badAgents as $agent) {
            if (str_contains($userAgent, $agent)) {
                return response()->json(['error' => 'Bot activity detected: Malicious User-Agent'], 403);
            }
        }

        return $next($request);
    }
}
