<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/db.php';

requireRole('administrateur');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ' . BASE_URL . '/pages/admin.php');
    exit;
}
csrfCheck();

$action = $_POST['action'] ?? '';
$monId  = currentUser()['id'];

switch ($action) {

    case 'set_role':
        $userId = (int) ($_POST['user_id'] ?? 0);
        $role   = $_POST['role'] ?? '';
        if (!in_array($role, ['utilisateur', 'critique', 'administrateur'], true)) {
            die('Rôle invalide.');
        }
        if ($userId === $monId) {
            die('Tu ne peux pas modifier ton propre rôle.');
        }
        $pdo->prepare('UPDATE users SET role = ? WHERE id = ?')->execute([$role, $userId]);
        break;

    case 'delete_review':
        $critiqueId = (int) ($_POST['critique_id'] ?? 0);
        $pdo->beginTransaction();
        $pdo->prepare('DELETE FROM likes WHERE critique_id = ?')->execute([$critiqueId]);
        $pdo->prepare('DELETE FROM critiques WHERE id = ?')->execute([$critiqueId]);
        $pdo->commit();
        break;

    case 'delete_user':
        $userId = (int) ($_POST['user_id'] ?? 0);
        if ($userId === $monId) {
            die('Tu ne peux pas supprimer ton propre compte.');
        }
        $pdo->beginTransaction();
        $pdo->prepare('DELETE FROM likes WHERE user_id = ?')->execute([$userId]);
        $pdo->prepare('DELETE FROM likes WHERE critique_id IN (SELECT id FROM critiques WHERE user_id = ?)')->execute([$userId]);
        $pdo->prepare('DELETE FROM critiques WHERE user_id = ?')->execute([$userId]);
        $pdo->prepare('DELETE FROM users WHERE id = ?')->execute([$userId]);
        $pdo->commit();
        break;

    default:
        die('Action inconnue.');
}

header('Location: ' . BASE_URL . '/pages/admin.php');
exit;