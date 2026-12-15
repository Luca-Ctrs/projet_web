<?php
require_once __DIR__ . '/../includes/db.php';

$requete = $connexion->query("SELECT * FROM livres");
$livres = $requete->fetchAll(PDO::FETCH_ASSOC);
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Catalogue des livres</title>
</head>
<body>

    <h1>Catalogue des livres</h1>

    <?php foreach ($livres as $livre): ?>

        <div>
            <h2><?= htmlspecialchars($livre['titre']) ?></h2>

            <p>Auteur : <?= htmlspecialchars($livre['auteur']) ?></p>

            <img
                src="../../images/livres/<?= htmlspecialchars($livre['image'] ?? '') ?>"
                alt="<?= htmlspecialchars($livre['titre']) ?>"
                width="150"
            >
        </div>

    <?php endforeach; ?>

</body>
</html>
