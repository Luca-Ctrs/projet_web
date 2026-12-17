
<?php

session_start();

header("Access-Control-Allow-Origin: http://127.0.0.1:5500");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . '/../includes/db.php';

// Vérifier que l'utilisateur est connecté
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Tu dois être connecté pour envoyer une demande."
    ]);
    exit;
}

// Vérifier la méthode
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Méthode non autorisée."
    ]);
    exit;
}

$user_id = (int) $_SESSION["user_id"];
$motivation = trim($_POST["motivation"] ?? "");

if ($motivation === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Explique pourquoi tu souhaites devenir critique."
    ]);
    exit;
}

try {
    // Vérifier le rôle actuel
    $verificationRole = $connexion->prepare(
        "SELECT role FROM users WHERE id = ?"
    );
    $verificationRole->execute([$user_id]);
    $utilisateur = $verificationRole->fetch(PDO::FETCH_ASSOC);

    if (!$utilisateur) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Utilisateur introuvable."
        ]);
        exit;
    }

    if (in_array($utilisateur["role"], ["critique", "administrateur"], true)) {
        echo json_encode([
            "success" => false,
            "message" => "Ton compte possède déjà les droits de critique."
        ]);
        exit;
    }

    // Vérifier qu'une demande n'est pas déjà en attente
    $verificationDemande = $connexion->prepare(
        "SELECT id FROM demandes_critiques
         WHERE user_id = ? AND statut = 'en_attente'"
    );
    $verificationDemande->execute([$user_id]);

    if ($verificationDemande->fetch()) {
        echo json_encode([
            "success" => false,
            "message" => "Tu as déjà une demande en attente."
        ]);
        exit;
    }

    // Enregistrer la demande
    $requete = $connexion->prepare(
        "INSERT INTO demandes_critiques (user_id, motivation)
         VALUES (?, ?)"
    );

    $requete->execute([$user_id, $motivation]);

    echo json_encode([
        "success" => true,
        "message" => "Ta demande a bien été envoyée à l'administrateur."
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Une erreur est survenue lors de l'envoi."
    ]);
}
