
CREATE DATABASE projet_critiques
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE projet_critiques;


-- TABLE USERS

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    mail VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(250) NOT NULL,
    role ENUM('utilisateur', 'critique', 'administrateur') DEFAULT 'utilisateur',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- TABLE LIVRES

CREATE TABLE livres (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titre VARCHAR(100) NOT NULL,
    auteur VARCHAR(100) NOT NULL,
    genre VARCHAR(100) NOT NULL,
    publication DATE NOT NULL,
    description TEXT NOT NULL
);


-- TABLE CRITIQUES

CREATE TABLE critiques (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titre VARCHAR(150) NOT NULL,
    contenu TEXT NOT NULL,
    note INT NOT NULL,
    user_id INT NOT NULL,
    livre_id INT NOT NULL
);


-- TABLE LIKES

CREATE TABLE likes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    critique_id INT NOT NULL
);
