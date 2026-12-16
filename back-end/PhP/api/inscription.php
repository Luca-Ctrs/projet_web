<?php

require_once __DIR__ . '/../includes/db.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://127.0.0.1:5500');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['message' => 'Méthode non autorisée.']);
    exit;
}

$nom = trim($_POST['nom'] ?? '');
$mail = trim($_POST['mail'] ?? '');
$password = $_POST['password'] ?? '';
$confirmation = $_POST['confirmation'] ?? '';

if ($nom === '' || $mail === '' || $password === '' || $confirmation === '') {
    http_response_code(400);
    echo json_encode(['message' => 'Tous les champs sont obligatoires.']);
    exit;
}

if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['message' => 'Adresse e-mail invalide.']);
    exit;
}

if (strlen($password) < 8) {
    http_response_code(400);
    echo json_encode(['message' => 'Le mot de passe doit contenir au moins 8 caractères.']);
    exit;
}

if ($password !== $confirmation) {
    http_response_code(400);
    echo json_encode(['message' => 'Les mots de passe ne correspondent pas.']);
    exit;
}

try {
    $verification = $connexion->prepare(
        "SELECT id FROM users WHERE mail = ?"
    );
    $verification->execute([$mail]);

    if ($verification->fetch()) {
        http_response_code(409);
        echo json_encode(['message' => 'Cette adresse e-mail est déjà utilisée.']);
        exit;
    }

    $motDePasseSecurise = password_hash($password, PASSWORD_DEFAULT);

    $requete = $connexion->prepare(
        "INSERT INTO users (nom, mail, password)
         VALUES (?, ?, ?)"
    );

    $requete->execute([$nom, $mail, $motDePasseSecurise]);

    echo json_encode([
        'success' => true,
        'message' => 'Votre compte a bien été créé !'
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['message' => 'Une erreur est survenue lors de l’inscription.']);
}
