<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonOut(['erreur' => 'Méthode non autorisée.'], 405);
}
apiRequireRole('critique', 'administrateur');

$livreId = (int) ($_POST['livre_id'] ?? 0);
$titre   = trim($_POST['titre'] ?? '');
$contenu = trim($_POST['contenu'] ?? '');
$note    = (int) ($_POST['note'] ?? 0);
$userId  = currentUser()['id'];

$stmt = $pdo->prepare('SELECT id FROM livres WHERE id = ?');
$stmt->execute([$livreId]);
if (!$stmt->fetch()) {
    jsonOut(['erreur' => 'Livre introuvable.'], 404);
}

if ($titre === '' || mb_strlen($titre) > 150 || $contenu === '') {
    jsonOut(['erreur' => 'Titre ou contenu invalide.'], 400);
}
if ($note < 1 || $note > 5) {
    jsonOut(['erreur' => 'La note doit être entre 1 et 5.'], 400);
}

$stmt = $pdo->prepare('SELECT id FROM critiques WHERE user_id = ? AND livre_id = ?');
$stmt->execute([$userId, $livreId]);
if ($stmt->fetch()) {
    jsonOut(['erreur' => 'Tu as déjà critiqué ce livre.'], 409);
}

$stmt = $pdo->prepare(
    'INSERT INTO critiques (titre, contenu, note, user_id, livre_id) VALUES (?, ?, ?, ?, ?)'
);
$stmt->execute([$titre, $contenu, $note, $userId, $livreId]);

jsonOut(['ok' => true, 'id' => (int) $pdo->lastInsertId()], 201);