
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

// Vérifier la connexion
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Tu dois être connecté."
    ]);
    exit;
}

// Vérifier le rôle
$role = $_SESSION["role"] ?? "";

if (!in_array($role, ["critique", "administrateur"], true)) {
    http_response_code(403);
    echo json_encode([
        "success" => false,
        "message" => "Ton compte ne permet pas de publier des critiques."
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

// Récupérer les données
$titre = trim($_POST["titre"] ?? "");
$contenu = trim($_POST["contenu"] ?? "");
$note = (int) ($_POST["note"] ?? 0);
$livre_id = (int) ($_POST["livre_id"] ?? 0);
$user_id = (int) $_SESSION["user_id"];

// Vérifier les champs
if (
    $titre === "" ||
    $contenu === "" ||
    $note < 1 ||
    $note > 5 ||
    $livre_id <= 0
) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Tous les champs sont obligatoires."
    ]);
    exit;
}

try {

    // Vérifier que le livre existe
    $verification = $connexion->prepare(
        "SELECT id FROM livres WHERE id = ?"
    );

    $verification->execute([$livre_id]);

    if (!$verification->fetch()) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Livre introuvable."
        ]);
        exit;
    }

    // Enregistrer la critique
    $requete = $connexion->prepare(
        "INSERT INTO critiques
        (titre, contenu, note, user_id, livre_id)
        VALUES (?, ?, ?, ?, ?)"
    );

    $requete->execute([
        $titre,
        $contenu,
        $note,
        $user_id,
        $livre_id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Ta critique a été publiée."
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Erreur lors de l'enregistrement de la critique."
    ]);

}
