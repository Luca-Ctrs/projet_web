
<?php

// Démarrer la session
session_start();

// Connexion à la base de données
require_once __DIR__ . '/../includes/db.php';

// En-têtes pour communiquer avec JavaScript
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://127.0.0.1:5500');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Gérer les requêtes OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

// Autoriser uniquement POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée.'
    ]);
    exit;
}

// Récupérer les informations envoyées
$mail = trim($_POST['mail'] ?? '');
$password = $_POST['password'] ?? '';

// Vérifier les champs
if ($mail === '' || $password === '') {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Veuillez remplir tous les champs.'
    ]);
    exit;
}

try {

    // Rechercher l'utilisateur
    $requete = $connexion->prepare("
        SELECT id, nom, mail, password, role
        FROM users
        WHERE mail = ?
    ");

    $requete->execute([$mail]);

    $utilisateur = $requete->fetch(PDO::FETCH_ASSOC);

    // Vérifier l'existence du compte et le mot de passe
    if (!$utilisateur || !password_verify($password, $utilisateur['password'])) {

        http_response_code(401);

        echo json_encode([
            'success' => false,
            'message' => 'Adresse e-mail ou mot de passe incorrect.'
        ]);

        exit;
    }

    // Renouveler l'identifiant de session
    session_regenerate_id(true);

    // Mémoriser l'utilisateur connecté
    $_SESSION['user_id'] = $utilisateur['id'];
    $_SESSION['nom'] = $utilisateur['nom'];
    $_SESSION['mail'] = $utilisateur['mail'];
    $_SESSION['role'] = $utilisateur['role'];

    // Envoyer la confirmation au JavaScript
    echo json_encode([
        'success' => true,
        'message' => 'Connexion réussie !',
        'utilisateur' => [
            'id' => $utilisateur['id'],
            'nom' => $utilisateur['nom'],
            'mail' => $utilisateur['mail'],
            'role' => $utilisateur['role']
        ]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Une erreur est survenue lors de la connexion.'
    ]);
}
