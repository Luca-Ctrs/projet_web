CREATE DATABASE IF NOT EXISTS projet_web
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE projet_web;



CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    mail VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    photo_profil VARCHAR(255) DEFAULT NULL,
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
    image VARCHAR(255) DEFAULT NULL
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


CREATE TABLE reponses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    critique_id INT NOT NULL,
    parent_id INT DEFAULT NULL,
    user_id INT NOT NULL,
    contenu TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (critique_id)
        REFERENCES critiques(id)
        ON DELETE CASCADE,

    FOREIGN KEY (parent_id)
        REFERENCES reponses(id)
        ON DELETE CASCADE,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS likes_reponses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    reponse_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (user_id, reponse_id),

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (reponse_id)
        REFERENCES reponses(id)
        ON DELETE CASCADE
);

CREATE TABLE demandes_critiques (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    motivation TEXT NOT NULL,
    statut ENUM('en_attente', 'acceptee', 'refusee')
        DEFAULT 'en_attente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    reponse_id INT NOT NULL,
    lu TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (user_id, reponse_id),

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (reponse_id)
        REFERENCES reponses(id)
        ON DELETE CASCADE
);