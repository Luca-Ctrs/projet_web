<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/db.php';

$livreId = (int) ($_GET['livre_id'] ?? 0);
$userId  = currentUser()['id'] ?? 0;

$sql = 'SELECT c.id, c.titre, c.contenu, c.note, c.livre_id,
               l.titre AS livre_titre, u.nom AS auteur_critique,
               (SELECT COUNT(*) FROM likes WHERE critique_id = c.id) AS nb_likes,
               (SELECT COUNT(*) FROM likes WHERE critique_id = c.id AND user_id = ?) AS deja_like
        FROM critiques c
        JOIN users u  ON u.id = c.user_id
        JOIN livres l ON l.id = c.livre_id';
$params = [$userId];

if ($livreId > 0) {
    $sql .= ' WHERE c.livre_id = ?';
    $params[] = $livreId;
}

$sql .= ' ORDER BY c.id DESC LIMIT 20';

$stmt = $pdo->prepare($sql);
$stmt->execute($params);

$critiques = array_map(function ($c) {
    $c['id']        = (int) $c['id'];
    $c['note']      = (int) $c['note'];
    $c['livre_id']  = (int) $c['livre_id'];
    $c['nb_likes']  = (int) $c['nb_likes'];
    $c['deja_like'] = (bool) $c['deja_like'];
    return $c;
}, $stmt->fetchAll());

jsonOut($critiques);