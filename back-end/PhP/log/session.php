
<?php

session_start();

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://127.0.0.1:5500');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

if (!isset($_SESSION['user_id'])) {
    echo json_encode([
        'connecte' => false,
        'message' => 'Aucun utilisateur connecté.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode([
    'connecte' => true,
    'utilisateur' => [
        'id' => $_SESSION['user_id'],
        'nom' => $_SESSION['nom'],
        'mail' => $_SESSION['mail'],
        'role' => $_SESSION['role']
    ]
], JSON_UNESCAPED_UNICODE);
