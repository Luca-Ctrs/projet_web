
<?php

session_start();

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://127.0.0.1:5500');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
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

$user_id = (int) $_SESSION['user_id'];

try {

    // Marquer une notification comme lue
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {

        $notification_id = filter_input(
            INPUT_POST,
            'notification_id',
            FILTER_VALIDATE_INT
        );

        if (!$notification_id) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Notification invalide.'
            ]);
            exit;
        }

        $requete = $connexion->prepare(
            "UPDATE notifications
             SET lu = 1
             WHERE id = ? AND user_id = ?"
        );

        $requete->execute([$notification_id, $user_id]);

        echo json_encode([
            'success' => true,
            'message' => 'Notification marquée comme lue.'
        ]);

        exit;
    }

    // Récupérer les notifications
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {

        $requete = $connexion->prepare(
            "SELECT
                n.id,
                n.lu,
                n.created_at,
                r.contenu,
                u.nom AS nom_auteur,
                c.id AS critique_id,
                c.livre_id AS livre_id,
                c.titre AS titre_critique
            FROM notifications n
            INNER JOIN reponses r ON n.reponse_id = r.id
            INNER JOIN users u ON r.user_id = u.id
            INNER JOIN critiques c ON r.critique_id = c.id
            WHERE n.user_id = ?
            ORDER BY n.created_at DESC"
        );

        $requete->execute([$user_id]);

        $notifications = $requete->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'notifications' => $notifications,
            'non_lues' => count(array_filter(
                $notifications,
                function ($notification) {
                    return (int) $notification['lu'] === 0;
                }
            ))
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée.'
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    error_log($e->getMessage());

    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors du traitement des notifications.'
    ]);
}
