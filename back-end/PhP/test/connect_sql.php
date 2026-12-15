<?php

require_once 'config.php';

$database = new Database();
$connexion = $database->connect();

if ($connexion) {
    echo "Connexion à la base de données réussie !";
}