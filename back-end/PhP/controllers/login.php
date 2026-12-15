<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/db.php';
$erreur = '';
$mail = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $mail = trim($_POST['mail'] ?? '');
    $mdp  = $_POST['password'] ?? '';

    $stmt = $pdo->prepare('SELECT id, nom, mail, password, role FROM users WHERE mail = ?');
    $stmt->execute([$mail]);
    $user = $stmt->fetch();

    if ($user && password_verify($mdp, $user['password'])) {
        session_regenerate_id(true);
        $_SESSION['user'] = [
            'id'   => (int) $user['id'],
            'nom'  => $user['nom'],
            'role' => $user['role'],
        ];
         header('Location: ' . FRONT_URL);
        exit;
    }

    $erreur = 'Mail ou mot de passe incorrect.';
}
?>
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><title>Connexion</title></head>
<body>
  <h1>Connexion</h1>

  <?php if (isset($_GET['inscription'])): ?>
    <p style="color:green">Inscription réussie, connecte-toi.</p>
  <?php endif; ?>

  <?php if ($erreur): ?>
    <p style="color:red"><?= htmlspecialchars($erreur) ?></p>
  <?php endif; ?>

  <form method="post">
    <input type="email" name="mail" placeholder="Mail" value="<?= htmlspecialchars($mail) ?>" required>
    <input type="password" name="password" placeholder="Mot de passe" required>
    <button type="submit">Se connecter</button>
  </form>
  <p><a href="register.php">Créer un compte</a></p>
</body>
</html>