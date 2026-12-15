<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/db.php';

requireRole('administrateur');

$users = $pdo->query('SELECT id, nom, mail, role FROM users ORDER BY id')->fetchAll();

$critiques = $pdo->query(
    'SELECT c.id, c.titre, c.note, u.nom AS auteur, l.titre AS livre
     FROM critiques c
     JOIN users u  ON u.id = c.user_id
     JOIN livres l ON l.id = c.livre_id
     ORDER BY c.id DESC'
)->fetchAll();

$action = BASE_URL . '/controllers/admin_action.php';
$token  = csrfToken();
?>
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><title>Administration</title></head>
<body>
  <p><a href="<?= FRONT_URL ?>">← Retour au site</a></p>
  <h1>Administration</h1>

  <h2>Utilisateurs</h2>
  <table border="1" cellpadding="6">
    <tr><th>ID</th><th>Nom</th><th>Mail</th><th>Rôle</th><th>Actions</th></tr>
    <?php foreach ($users as $u): ?>
      <tr>
        <td><?= (int) $u['id'] ?></td>
        <td><?= htmlspecialchars($u['nom']) ?></td>
        <td><?= htmlspecialchars($u['mail']) ?></td>
        <td><?= htmlspecialchars($u['role']) ?></td>
        <td>
          <?php if ((int) $u['id'] !== currentUser()['id']): ?>
            <form method="post" action="<?= $action ?>" style="display:inline">
              <input type="hidden" name="csrf" value="<?= $token ?>">
              <input type="hidden" name="action" value="set_role">
              <input type="hidden" name="user_id" value="<?= (int) $u['id'] ?>">
              <select name="role">
                <?php foreach (['utilisateur', 'critique', 'administrateur'] as $r): ?>
                  <option value="<?= $r ?>" <?= $r === $u['role'] ? 'selected' : '' ?>><?= $r ?></option>
                <?php endforeach; ?>
              </select>
              <button type="submit">Changer</button>
            </form>
            <form method="post" action="<?= $action ?>" style="display:inline"
                  onsubmit="return confirm('Supprimer cet utilisateur et toutes ses critiques ?')">
              <input type="hidden" name="csrf" value="<?= $token ?>">
              <input type="hidden" name="action" value="delete_user">
              <input type="hidden" name="user_id" value="<?= (int) $u['id'] ?>">
              <button type="submit">Supprimer</button>
            </form>
          <?php else: ?>
            (toi)
          <?php endif; ?>
        </td>
      </tr>
    <?php endforeach; ?>
  </table>

  <h2>Critiques</h2>
  <table border="1" cellpadding="6">
    <tr><th>Livre</th><th>Titre</th><th>Note</th><th>Auteur</th><th>Action</th></tr>
    <?php foreach ($critiques as $c): ?>
      <tr>
        <td><?= htmlspecialchars($c['livre']) ?></td>
        <td><?= htmlspecialchars($c['titre']) ?></td>
        <td><?= (int) $c['note'] ?>/5</td>
        <td><?= htmlspecialchars($c['auteur']) ?></td>
        <td>
          <form method="post" action="<?= $action ?>"
                onsubmit="return confirm('Supprimer cette critique ?')">
            <input type="hidden" name="csrf" value="<?= $token ?>">
            <input type="hidden" name="action" value="delete_review">
            <input type="hidden" name="critique_id" value="<?= (int) $c['id'] ?>">
            <button type="submit">Supprimer</button>
          </form>
        </td>
      </tr>
    <?php endforeach; ?>
  </table>
</body>
</html>