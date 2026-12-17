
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
        'message' => 'Méthode non autorisée.'
    ]);
    exit;
}

// Vérifier la connexion
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode([
        'message' => 'Tu dois être connecté pour répondre.'
    ]);
    exit;
}

require_once __DIR__ . '/../includes/db.php';

// Récupérer les données
$critique_id = filter_input(INPUT_POST, 'critique_id', FILTER_VALIDATE_INT);
$parent_id = $_POST['parent_id'] ?? null;
$contenu = trim($_POST['contenu'] ?? '');

if ($parent_id === '') {
    $parent_id = null;
} elseif ($parent_id !== null) {
    $parent_id = filter_var($parent_id, FILTER_VALIDATE_INT);
}

if (!$critique_id || $contenu === '' ||
    ($parent_id !== null && !$parent_id)) {

    http_response_code(400);
    echo json_encode([
        'message' => 'Les informations sont invalides.'
    ]);
    exit;
}

try {

    // Vérifier que la critique existe
    $verification = $connexion->prepare(
        "SELECT id FROM critiques WHERE id = ?"
    );

    $verification->execute([$critique_id]);

    if (!$verification->fetch()) {
        http_response_code(404);
        echo json_encode([
            'message' => 'Cette critique est introuvable.'
        ]);
        exit;
    }

    // Vérifier que la réponse parente appartient à la même critique
    if ($parent_id !== null) {

        $verificationParent = $connexion->prepare(
            "SELECT id FROM reponses
             WHERE id = ? AND critique_id = ?"
        );

        $verificationParent->execute([
            $parent_id,
            $critique_id
        ]);

        if (!$verificationParent->fetch()) {
            http_response_code(400);
            echo json_encode([
                'message' => 'La réponse parente est invalide.'
            ]);
            exit;
        }
    }

    // Enregistrer la réponse
    $requete = $connexion->prepare(
        "INSERT INTO reponses
         (critique_id, parent_id, user_id, contenu)
         VALUES (?, ?, ?, ?)"
    );

    $requete->execute([
        $critique_id,
        $parent_id,
        $_SESSION['user_id'],
        $contenu
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Réponse publiée !',
        'reponse_id' => $connexion->lastInsertId()
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'message' => 'Impossible de publier la réponse.'
    ], JSON_UNESCAPED_UNICODE);
}
