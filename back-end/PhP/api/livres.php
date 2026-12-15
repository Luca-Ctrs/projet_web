<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/db.php';

$sql = 'SELECT l.id, l.titre, l.auteur, l.epoque, l.annee,
               l.description AS resume, l.couverture_url,
               ROUND(AVG(c.note), 1) AS note,
               COUNT(c.id) AS nb_critiques
        FROM livres l
        LEFT JOIN critiques c ON c.livre_id = l.id
        GROUP BY l.id
        ORDER BY l.titre';

$livres = $pdo->query($sql)->fetchAll();

header('Content-Type: application/json; charset=utf-8');
echo json_encode($livres, JSON_UNESCAPED_UNICODE);