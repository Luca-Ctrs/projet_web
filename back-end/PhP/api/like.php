
<?php

session_start();

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://127.0.0.1:5500');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

// Vérifier que l'utilisateur est connecté
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Tu dois être connecté pour liker une critique.'
    ]);

    exit;
}

// Vérifier la méthode
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée.'
    ]);

    exit;
}

require_once __DIR__ . '/../includes/db.php';

$userId = $_SESSION['user_id'];
$critiqueId = $_POST['critique_id'] ?? null;

if (!$critiqueId || !filter_var($critiqueId, FILTER_VALIDATE_INT) || $critiqueId <= 0) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Identifiant de critique invalide.'
    ]);

    exit;
}

try {

    // Vérifier que la critique existe
    $verification = $connexion->prepare(
        "SELECT id FROM critiques WHERE id = ?"
    );

    $verification->execute([$critiqueId]);

    if (!$verification->fetch()) {
        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Cette critique n’existe pas.'
        ]);

        exit;
    }

    // Vérifier si l'utilisateur a déjà liké
    $requete = $connexion->prepare(
        "SELECT id FROM likes WHERE user_id = ? AND critique_id = ?"
    );

    $requete->execute([$userId, $critiqueId]);

    $like = $requete->fetch(PDO::FETCH_ASSOC);

    if ($like) {

        // Retirer le like
        $suppression = $connexion->prepare(
            "DELETE FROM likes WHERE user_id = ? AND critique_id = ?"
        );

        $suppression->execute([$userId, $critiqueId]);

        $aime = false;

    } else {

        // Ajouter le like
        $ajout = $connexion->prepare(
            "INSERT INTO likes (user_id, critique_id) VALUES (?, ?)"
        );

        $ajout->execute([$userId, $critiqueId]);

        $aime = true;
    }

    // Compter les likes
    $compteur = $connexion->prepare(
        "SELECT COUNT(*) FROM likes WHERE critique_id = ?"
    );

    $compteur->execute([$critiqueId]);

    $nombreLikes = (int) $compteur->fetchColumn();

    echo json_encode([
        'success' => true,
        'aime' => $aime,
        'nombre_likes' => $nombreLikes,
        'message' => $aime ? 'Critique likée !' : 'Like retiré.'
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Une erreur est survenue lors du traitement du like.'
    ], JSON_UNESCAPED_UNICODE);

}
