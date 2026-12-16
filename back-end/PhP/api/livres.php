
<?php
header("Access-Control-Allow-Origin: http://127.0.0.1:5500");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

require_once __DIR__ . '/../includes/db.php';

header('Content-Type: application/json; charset=utf-8');

try {

    // Récupérer les livres et leur note moyenne
    $requete = $connexion->query("
        SELECT
            livres.*,
            (
                SELECT AVG(note)
                FROM critiques
                WHERE critiques.livre_id = livres.id
            ) AS note
        FROM livres
    ");

    $livres = $requete->fetchAll(PDO::FETCH_ASSOC);

    // Récupérer toutes les critiques
    $requeteCritiques = $connexion->query("
        SELECT
            critiques.id,
            critiques.titre,
            critiques.contenu,
            critiques.note,
            critiques.livre_id,
            users.nom,
            livres.titre AS titre_livre
        FROM critiques
        INNER JOIN users ON critiques.user_id = users.id
        INNER JOIN livres ON critiques.livre_id = livres.id
    ");

    $critiques = $requeteCritiques->fetchAll(PDO::FETCH_ASSOC);

    // Envoyer les deux listes au JavaScript
    echo json_encode([
        'livres' => $livres,
        'critiques' => $critiques
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'erreur' => 'Impossible de récupérer les données.'
    ]);

}
