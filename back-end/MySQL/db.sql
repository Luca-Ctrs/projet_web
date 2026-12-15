

CREATE DATABASE IF NOT EXISTS projet_web
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE projet_web;



CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    mail VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('utilisateur', 'critique', 'administrateur')
        DEFAULT 'utilisateur',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);




CREATE TABLE IF NOT EXISTS livres (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titre VARCHAR(100) NOT NULL,
    auteur VARCHAR(100) NOT NULL,
    genre VARCHAR(100) NOT NULL,
    publication DATE NOT NULL,
    description TEXT NOT NULL,

    image VARCHAR(255) DEFAULT NULL,
    editeur VARCHAR(150) DEFAULT NULL,
    isbn VARCHAR(20) DEFAULT NULL,
    nombre_pages INT DEFAULT NULL,
    langue VARCHAR(50) DEFAULT 'Français',
    saga VARCHAR(150) DEFAULT NULL,
    tome INT DEFAULT NULL
);




CREATE TABLE IF NOT EXISTS critiques (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titre VARCHAR(150) NOT NULL,
    contenu TEXT NOT NULL,
    note INT NOT NULL,
    user_id INT NOT NULL,
    livre_id INT NOT NULL,

    CONSTRAINT fk_critiques_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_critiques_livres
        FOREIGN KEY (livre_id)
        REFERENCES livres(id)
        ON DELETE CASCADE
);




CREATE TABLE IF NOT EXISTS likes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    critique_id INT NOT NULL,

    UNIQUE (user_id, critique_id),

    CONSTRAINT fk_likes_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_likes_critiques
        FOREIGN KEY (critique_id)
        REFERENCES critiques(id)
        ON DELETE CASCADE
);
