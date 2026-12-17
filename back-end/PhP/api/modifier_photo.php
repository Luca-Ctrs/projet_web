
<?php

session_start();

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://127.0.0.1:5500');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: POST, OPTIONS');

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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée.'
    ]);
    exit;
}

require_once __DIR__ . '/../includes/db.php';

if (!isset($_FILES['photo'])) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Aucune photo reçue.'
    ]);
    exit;
}

$photo = $_FILES['photo'];

if ($photo['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de l’envoi de la photo.'
    ]);
    exit;
}

if ($photo['size'] > 5 * 1024 * 1024) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'La photo ne doit pas dépasser 5 Mo.'
    ]);
    exit;
}

$typesAutorises = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp'
];

$type = mime_content_type($photo['tmp_name']);

if (!isset($typesAutorises[$type])) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Format accepté : JPG, PNG ou WEBP.'
    ]);
    exit;
}

$dossier = __DIR__ . '/../../../front-end/Images/profils/';

if (!is_dir($dossier)) {
    mkdir($dossier, 0755, true);
}

$nomFichier = 'profil_' . $_SESSION['user_id'] . '_' . bin2hex(random_bytes(8)) . '.' . $typesAutorises[$type];

$destination = $dossier . $nomFichier;

if (!move_uploaded_file($photo['tmp_name'], $destination)) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Impossible d’enregistrer la photo.'
    ]);
    exit;
}

$cheminPhoto = '../Images/profils/' . $nomFichier;

$requete = $connexion->prepare(
    "UPDATE users SET photo_profil = ? WHERE id = ?"
);

$requete->execute([
    $cheminPhoto,
    $_SESSION['user_id']
]);

echo json_encode([
    'success' => true,
    'message' => 'Photo de profil mise à jour !',
    'photo' => $cheminPhoto
], JSON_UNESCAPED_UNICODE);
