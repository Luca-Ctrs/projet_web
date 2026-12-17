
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
$mail = trim($_POST["mail"] ?? "");

if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Adresse mail invalide."
    ]);
    exit;
}

try {
    // Vérifier que l'adresse n'est pas déjà utilisée
    $verification = $connexion->prepare(
        "SELECT id FROM users WHERE mail = ? AND id != ?"
    );
    $verification->execute([$mail, $user_id]);

    if ($verification->fetch()) {
        http_response_code(409);
        echo json_encode([
            "success" => false,
            "message" => "Cette adresse mail est déjà utilisée."
        ]);
        exit;
    }

    // Modifier l'adresse mail
    $requete = $connexion->prepare(
        "UPDATE users SET mail = ? WHERE id = ?"
    );

    $requete->execute([$mail, $user_id]);

    // Mettre à jour la session
    $_SESSION["mail"] = $mail;

    echo json_encode([
        "success" => true,
        "message" => "Ton adresse mail a bien été modifiée."
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Erreur lors de la modification du compte."
    ]);
}
