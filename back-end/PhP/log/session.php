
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

require_once __DIR__ . '/../includes/db.php';

try {

    $requete = $connexion->prepare(
        "SELECT id, nom, mail, role, photo_profil
         FROM users
         WHERE id = ?"
    );

    $requete->execute([$_SESSION['user_id']]);

    $utilisateur = $requete->fetch(PDO::FETCH_ASSOC);

    if (!$utilisateur) {
        echo json_encode([
            'connecte' => false,
            'message' => 'Utilisateur introuvable.'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // Actualiser les informations de session
    $_SESSION['nom'] = $utilisateur['nom'];
    $_SESSION['mail'] = $utilisateur['mail'];
    $_SESSION['role'] = $utilisateur['role'];

    echo json_encode([
        'connecte' => true,
        'utilisateur' => $utilisateur
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'connecte' => false,
        'message' => 'Erreur lors du chargement du compte.'
    ], JSON_UNESCAPED_UNICODE);
}
