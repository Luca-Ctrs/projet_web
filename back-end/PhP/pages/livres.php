<?php
echo "TEST PHP OK";
exit;

require_once __DIR__ . '/../includes/db.php';

$requete = $connexion->query("SELECT * FROM livres");
$livres = $requete->fetchAll(PDO::FETCH_ASSOC);

$requeteCritiques = $connexion->query("
    SELECT critiques.*, users.nom, livres.titre AS titre_livre
    FROM critiques
    INNER JOIN users ON critiques.user_id = users.id
    INNER JOIN livres ON critiques.livre_id = livres.id
");

$critiques = $requeteCritiques->fetchAll(PDO::FETCH_ASSOC);

var_dump($critiques);
exit;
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
    
<?php foreach ($critiques as $critique): ?>

    <?php if ($critique['livre_id'] == $livre['id']): ?>

        <div>
            <h3><?= htmlspecialchars($critique['titre']) ?></h3>

            <p><?= htmlspecialchars($critique['contenu']) ?></p>

            <p>Note : <?= htmlspecialchars($critique['note']) ?>/5</p>

            <p>Publié par : <?= htmlspecialchars($critique['nom']) ?></p>
        </div>

    <?php endif; ?>

<?php endforeach; ?>


    <?php endforeach; ?>

</body>
</html>
