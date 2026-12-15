<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonOut(['erreur' => 'Méthode non autorisée.'], 405);
}
apiRequireLogin();

$critiqueId = (int) ($_POST['critique_id'] ?? 0);

$stmt = $pdo->prepare('SELECT user_id FROM critiques WHERE id = ?');
$stmt->execute([$critiqueId]);
$critique = $stmt->fetch();

if (!$critique) {
    jsonOut(['erreur' => 'Critique introuvable.'], 404);
}

$estAuteur = (int) $critique['user_id'] === currentUser()['id'];
if (!$estAuteur && !hasRole('administrateur')) {
    jsonOut(['erreur' => 'Accès refusé.'], 403);
}

$pdo->beginTransaction();
$pdo->prepare('DELETE FROM likes WHERE critique_id = ?')->execute([$critiqueId]);
$pdo->prepare('DELETE FROM critiques WHERE id = ?')->execute([$critiqueId]);
$pdo->commit();

jsonOut(['ok' => true]);