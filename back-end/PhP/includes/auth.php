<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
require_once __DIR__ . '/../config/config.php';

function isLoggedIn(): bool {
    return isset($_SESSION['user']);
}

function currentUser(): ?array {
    return $_SESSION['user'] ?? null;
}

function hasRole(string ...$roles): bool {
    return isLoggedIn() && in_array($_SESSION['user']['role'], $roles, true);
}

// Pour les pages PHP classiques (redirection)
function requireLogin(): void {
    if (!isLoggedIn()) {
        header('Location: ' . BASE_URL . '/controllers/login.php');
        exit;
    }
}

function requireRole(string ...$roles): void {
    requireLogin();
    if (!hasRole(...$roles)) {
        http_response_code(403);
        die('Accès refusé.');
    }
}

// Pour l'API (réponse JSON)
function jsonOut(array $data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function apiRequireLogin(): void {
    if (!isLoggedIn()) {
        jsonOut(['erreur' => 'Connexion requise.'], 401);
    }
}

function apiRequireRole(string ...$roles): void {
    apiRequireLogin();
    if (!hasRole(...$roles)) {
        jsonOut(['erreur' => 'Accès refusé.'], 403);
    }
}