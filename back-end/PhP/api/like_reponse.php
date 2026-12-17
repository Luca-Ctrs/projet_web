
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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée.'
    ]);

    exit;
}

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Tu dois être connecté pour liker une réponse.'
    ]);

    exit;
}

require_once __DIR__ . '/../includes/db.php';

$userId = $_SESSION['user_id'];
$reponseId = $_POST['reponse_id'] ?? null;

if (!$reponseId || !filter_var($reponseId, FILTER_VALIDATE_INT) || $reponseId <= 0) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Identifiant de réponse invalide.'
    ]);

    exit;
}

try {

    // Vérifier que la réponse existe
    $verification = $connexion->prepare(
        "SELECT id FROM reponses WHERE id = ?"
    );

    $verification->execute([$reponseId]);

    if (!$verification->fetch()) {
        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Cette réponse n’existe pas.'
        ]);

        exit;
    }

    // Vérifier si l'utilisateur a déjà liké
    $requete = $connexion->prepare(
        "SELECT id FROM likes_reponses
         WHERE user_id = ? AND reponse_id = ?"
    );

    $requete->execute([$userId, $reponseId]);

    $like = $requete->fetch(PDO::FETCH_ASSOC);

    if ($like) {

        // Retirer le like
        $suppression = $connexion->prepare(
            "DELETE FROM likes_reponses
             WHERE user_id = ? AND reponse_id = ?"
        );

        $suppression->execute([$userId, $reponseId]);

        $aime = false;

    } else {

        // Ajouter le like
        $ajout = $connexion->prepare(
            "INSERT INTO likes_reponses (user_id, reponse_id)
             VALUES (?, ?)"
        );

        $ajout->execute([$userId, $reponseId]);

        $aime = true;
    }

    // Compter les likes
    $compteur = $connexion->prepare(
        "SELECT COUNT(*) FROM likes_reponses
         WHERE reponse_id = ?"
    );

    $compteur->execute([$reponseId]);

    $nombreLikes = (int) $compteur->fetchColumn();

    echo json_encode([
        'success' => true,
        'aime' => $aime,
        'nombre_likes' => $nombreLikes
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors du traitement du like.'
    ], JSON_UNESCAPED_UNICODE);

}
