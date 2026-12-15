<?php
require_once __DIR__ . '/../includes/auth.php';

if (isLoggedIn()) {
    jsonOut(['connecte' => true, 'user' => currentUser()]);
}
jsonOut(['connecte' => false]);