<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonOut(['erreur' => 'Méthode non autorisée.'], 405);
}
apiRequireLogin();

$critiqueId = (int) ($_POST['critique_id'] ?? 0);
$userId     = currentUser()['id'];

$stmt = $pdo->prepare('SELECT id FROM critiques WHERE id = ?');
$stmt->execute([$critiqueId]);
if (!$stmt->fetch()) {
    jsonOut(['erreur' => 'Critique introuvable.'], 404);
}

$stmt = $pdo->prepare('SELECT id FROM likes WHERE user_id = ? AND critique_id = ?');
$stmt->execute([$userId, $critiqueId]);
$like = $stmt->fetch();

if ($like) {
    $pdo->prepare('DELETE FROM likes WHERE id = ?')->execute([$like['id']]);
    $liked = false;
} else {
    $pdo->prepare('INSERT INTO likes (user_id, critique_id) VALUES (?, ?)')
        ->execute([$userId, $critiqueId]);
    $liked = true;
}

$stmt = $pdo->prepare('SELECT COUNT(*) FROM likes WHERE critique_id = ?');
$stmt->execute([$critiqueId]);

jsonOut(['liked' => $liked, 'nb_likes' => (int) $stmt->fetchColumn()]);