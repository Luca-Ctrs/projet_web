
<?php
require_once __DIR__ . '/../includes/db.php';


$users = $connexion->query("SELECT * FROM users")->fetchAll(PDO::FETCH_ASSOC);
$livres = $connexion->query("SELECT * FROM livres")->fetchAll(PDO::FETCH_ASSOC);
$critiques = $connexion->query("SELECT * FROM critiques")->fetchAll(PDO::FETCH_ASSOC);
$likes = $connexion->query("SELECT * FROM likes")->fetchAll(PDO::FETCH_ASSOC);
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Administration - Base de données</title>
</head>
<body>

<h1>Tableau de bord - Base de données</h1>

<h2>Utilisateurs (<?= count($users) ?>)</h2>
<pre><?php print_r($users); ?></pre>

<h2>Livres (<?= count($livres) ?>)</h2>
<pre><?php print_r($livres); ?></pre>

<h2>Critiques (<?= count($critiques) ?>)</h2>
<pre><?php print_r($critiques); ?></pre>

<h2>Likes (<?= count($likes) ?>)</h2>
<pre><?php print_r($likes); ?></pre>

</body>
</html>
