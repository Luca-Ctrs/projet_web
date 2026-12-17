
<?php

session_start();

header("Access-Control-Allow-Origin: http://127.0.0.1:5500");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . "/../includes/db.php";

try {

    if (!isset($_SESSION["user_id"])) {
        throw new Exception("Vous devez être connecté.");
    }

    if (!in_array($_SESSION["role"], ["critique", "administrateur"])) {
        throw new Exception("Vous n'avez pas les droits nécessaires.");
    }

    $livre_id = filter_input(INPUT_POST, "livre_id", FILTER_VALIDATE_INT);
    $titre = trim($_POST["titre"] ?? "");
    $contenu = trim($_POST["contenu"] ?? "");
    $note = filter_input(INPUT_POST, "note", FILTER_VALIDATE_INT);

    if (!$livre_id || $titre === "" || $contenu === "" || !$note) {
        throw new Exception("Tous les champs sont obligatoires.");
    }

    if ($note < 1 || $note > 5) {
        throw new Exception("La note doit être comprise entre 1 et 5.");
    }

    $verifier = $connexion->prepare(
        "SELECT id FROM livres WHERE id = ?"
    );
    $verifier->execute([$livre_id]);

    if (!$verifier->fetch()) {
        throw new Exception("Ce livre n'existe pas.");
    }

    $requete = $connexion->prepare(
        "INSERT INTO critiques (titre, contenu, note, user_id, livre_id)
         VALUES (?, ?, ?, ?, ?)"
    );

    $requete->execute([
        $titre,
        $contenu,
        $note,
        $_SESSION["user_id"],
        $livre_id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Critique publiée avec succès."
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
