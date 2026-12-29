<?php
require_once __DIR__ . '/../config/config.php';

/**
 * CORS middleware – only needed when the frontend runs on ANOTHER domain than the API
 * (e.g. frontend on Netlify/GitHub Pages, backend on DigitalOcean).
 *
 * Browsers block such requests unless the API says "this origin is allowed".
 * Before PUT/DELETE/JSON requests the browser first sends an OPTIONS "preflight" request.
 *
 * Registered once in index.php:  Flight::before('start', ...)
 */
class CorsMiddleware
{
    public function before()
    {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        $allowed = array_filter(array_map('trim', explode(',', Config::CORS_ALLOWED_ORIGINS())));

        if ($origin !== '' && in_array($origin, $allowed, true)) {
            header("Access-Control-Allow-Origin: $origin");
            header('Vary: Origin');
            header('Access-Control-Allow-Headers: Authorization, Content-Type');
            header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
            header('Access-Control-Max-Age: 3600');
        }

        // Preflight request: answer immediately, no route is executed
        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
    }
}
