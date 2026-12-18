
<?php

session_start();

header("Access-Control-Allow-Origin: http://127.0.0.1:5500");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

require_once __DIR__ . '/../includes/db.php';

try {

    $userId = $_SESSION['user_id'] ?? 0;

    // ==========================================
    // RECUPERER LES CRITIQUES ET LEURS LIKES
    // ==========================================

    $requeteCritiques = $connexion->prepare("
        SELECT
            critiques.id,
            critiques.titre,
            critiques.contenu,
            critiques.note,
            critiques.livre_id,
            critiques.user_id,
            critiques.created_at,

            users.nom,

            livres.titre AS titre_livre,
            livres.auteur AS auteur_livre,

            COUNT(DISTINCT likes.id) AS nombre_likes,

            MAX(
                CASE
                    WHEN likes.user_id = :user_id THEN 1
                    ELSE 0
                END
            ) AS utilisateur_aime

        FROM critiques

        INNER JOIN users
            ON critiques.user_id = users.id

        INNER JOIN livres
            ON critiques.livre_id = livres.id

        LEFT JOIN likes
            ON likes.critique_id = critiques.id

        GROUP BY
            critiques.id,
            critiques.titre,
            critiques.contenu,
            critiques.note,
            critiques.livre_id,
            critiques.user_id,
            users.nom,
            livres.titre,
            livres.auteur

        ORDER BY critiques.id DESC
    ");

    $requeteCritiques->execute([
        'user_id' => $userId
    ]);

    $critiques = $requeteCritiques->fetchAll(PDO::FETCH_ASSOC);

    foreach ($critiques as &$critique) {
        $critique['nombre_likes'] = (int) $critique['nombre_likes'];
        $critique['utilisateur_aime'] = (bool) $critique['utilisateur_aime'];
    }

    unset($critique);


    // ==========================================
    // RECUPERER LES REPONSES ET LEURS LIKES
    // ==========================================

    $requeteReponses = $connexion->prepare("
        SELECT
            reponses.id,
            reponses.critique_id,
            reponses.parent_id,
            reponses.user_id,
            reponses.contenu,
            reponses.created_at,

            users.nom,

            COUNT(DISTINCT likes_reponses.id) AS nombre_likes,

            MAX(
                CASE
                    WHEN likes_reponses.user_id = :user_id THEN 1
                    ELSE 0
                END
            ) AS utilisateur_aime

        FROM reponses

        INNER JOIN users
            ON reponses.user_id = users.id

        LEFT JOIN likes_reponses
            ON likes_reponses.reponse_id = reponses.id

        GROUP BY
            reponses.id,
            reponses.critique_id,
            reponses.parent_id,
            reponses.user_id,
            reponses.contenu,
            reponses.created_at,
            users.nom

        ORDER BY reponses.created_at ASC
    ");

    $requeteReponses->execute([
        'user_id' => $userId
    ]);

    $reponses = $requeteReponses->fetchAll(PDO::FETCH_ASSOC);

    foreach ($reponses as &$reponse) {
        $reponse['nombre_likes'] = (int) $reponse['nombre_likes'];
        $reponse['utilisateur_aime'] = (bool) $reponse['utilisateur_aime'];
    }

    unset($reponse);


    // ==========================================
    // ENVOYER LES DONNEES
    // ==========================================

    echo json_encode([
        'critiques' => $critiques,
        'reponses' => $reponses
    ], JSON_UNESCAPED_UNICODE);


} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'erreur' => 'Impossible de récupérer les discussions.'
    ], JSON_UNESCAPED_UNICODE);

}

