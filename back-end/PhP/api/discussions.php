
<?php

header("Access-Control-Allow-Origin: http://127.0.0.1:5500");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../includes/db.php';

try {

    // Récupérer les critiques principales
    $requeteCritiques = $connexion->query("
        SELECT
            critiques.id,
            critiques.titre,
            critiques.contenu,
            critiques.note,
            critiques.livre_id,
            critiques.user_id,
            users.nom,
            livres.titre AS titre_livre
        FROM critiques
        INNER JOIN users ON critiques.user_id = users.id
        INNER JOIN livres ON critiques.livre_id = livres.id
        ORDER BY critiques.id DESC
    ");

    $critiques = $requeteCritiques->fetchAll(PDO::FETCH_ASSOC);

    // Récupérer toutes les réponses
    $requeteReponses = $connexion->query("
        SELECT
            reponses.id,
            reponses.critique_id,
            reponses.parent_id,
            reponses.user_id,
            reponses.contenu,
            reponses.created_at,
            users.nom
        FROM reponses
        INNER JOIN users ON reponses.user_id = users.id
        ORDER BY reponses.created_at ASC
    ");

    $reponses = $requeteReponses->fetchAll(PDO::FETCH_ASSOC);

    // Envoyer les données au JavaScript
    echo json_encode([
        'critiques' => $critiques,
        'reponses' => $reponses
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'erreur' => 'Impossible de récupérer les discussions.'
    ]);

}
