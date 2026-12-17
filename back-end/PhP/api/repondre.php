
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
        'message' => 'Tu dois être connecté.'
    ]);
    exit;
}

require_once __DIR__ . '/../includes/db.php';

try {

    $user_id = (int) $_SESSION['user_id'];

    $critique_id = filter_input(
        INPUT_POST,
        'critique_id',
        FILTER_VALIDATE_INT
    );

    $parent_id = filter_input(
        INPUT_POST,
        'parent_id',
        FILTER_VALIDATE_INT
    );

    $contenu = trim($_POST['contenu'] ?? '');

    if (!$critique_id || $contenu === '') {
        throw new Exception('Les champs obligatoires sont manquants.');
    }

    // Vérifier que la critique existe et récupérer son auteur
    $requete = $connexion->prepare(
        "SELECT id, user_id
         FROM critiques
         WHERE id = ?"
    );

    $requete->execute([$critique_id]);

    $critique = $requete->fetch(PDO::FETCH_ASSOC);

    if (!$critique) {
        throw new Exception('Cette critique n’existe pas.');
    }

    $auteurCritique = (int) $critique['user_id'];

    // Vérifier la réponse parente si nécessaire
    if ($parent_id !== false && $parent_id !== null) {

        $verification = $connexion->prepare(
            "SELECT id
             FROM reponses
             WHERE id = ? AND critique_id = ?"
        );

        $verification->execute([
            $parent_id,
            $critique_id
        ]);

        if (!$verification->fetch()) {
            throw new Exception('La réponse parente est invalide.');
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
        $parent_id ?: null,
        $user_id,
        $contenu
    ]);

    $reponse_id = (int) $connexion->lastInsertId();

    // Créer une notification pour l'auteur de la critique
    // Même si l'auteur répond à sa propre critique.
    $notification = $connexion->prepare(
        "INSERT INTO notifications (user_id, reponse_id)
         VALUES (?, ?)"
    );

    $notification->execute([
        $auteurCritique,
        $reponse_id
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Réponse publiée avec succès.',
        'reponse_id' => $reponse_id
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {

    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
