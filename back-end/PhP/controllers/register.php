<?php
session_start();
require_once __DIR__ . '/../includes/db.php';

$erreurs = [];
$nom = '';
$mail = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $nom     = trim($_POST['nom'] ?? '');
    $mail    = trim($_POST['mail'] ?? '');
    $mdp     = $_POST['password'] ?? '';
    $confirm = $_POST['password_confirm'] ?? '';

    if ($nom === '' || strlen($nom) > 100) {
        $erreurs[] = 'Nom invalide.';
    }
    if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) {
        $erreurs[] = 'Adresse mail invalide.';
    }
    if (strlen($mdp) < 8) {
        $erreurs[] = 'Le mot de passe doit faire au moins 8 caractères.';
    }
    if ($mdp !== $confirm) {
        $erreurs[] = 'Les mots de passe ne correspondent pas.';
    }

    if (!$erreurs) {
        $stmt = $pdo->prepare('SELECT id FROM users WHERE mail = ?');
        $stmt->execute([$mail]);
        if ($stmt->fetch()) {
            $erreurs[] = 'Cette adresse mail est déjà utilisée.';
        }
    }

    if (!$erreurs) {
        $hash = password_hash($mdp, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('INSERT INTO users (nom, mail, password) VALUES (?, ?, ?)');
        $stmt->execute([$nom, $mail, $hash]);

        header('Location: login.php?inscription=ok');
        exit;
    }
}
?>
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><title>Inscription</title></head>
<body>
  <h1>Inscription</h1>

  <?php foreach ($erreurs as $e): ?>
    <p style="color:red"><?= htmlspecialchars($e) ?></p>
  <?php endforeach; ?>

  <form method="post">
    <input type="text" name="nom" placeholder="Nom" value="<?= htmlspecialchars($nom) ?>" required>
    <input type="email" name="mail" placeholder="Mail" value="<?= htmlspecialchars($mail) ?>" required>
    <input type="password" name="password" placeholder="Mot de passe" required>
    <input type="password" name="password_confirm" placeholder="Confirmer" required>
    <button type="submit">S'inscrire</button>
  </form>
</body>
</html>