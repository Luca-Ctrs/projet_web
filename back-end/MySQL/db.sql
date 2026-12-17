CREATE DATABASE IF NOT EXISTS projet_web
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE projet_web;

CREATE TABLE IF NOT EXISTS users (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) COLLATE utf8mb4_unicode_ci NOT NULL,
    mail VARCHAR(150) COLLATE utf8mb4_unicode_ci NOT NULL UNIQUE,
    password VARCHAR(255) COLLATE utf8mb4_unicode_ci NOT NULL,
    photo_profil VARCHAR(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
    role ENUM('utilisateur', 'critique', 'administrateur') COLLATE utf8mb4_unicode_ci
        DEFAULT 'critique',
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS livres (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    titre VARCHAR(100) COLLATE utf8mb4_unicode_ci NOT NULL,
    auteur VARCHAR(100) COLLATE utf8mb4_unicode_ci NOT NULL,
    genre VARCHAR(100) COLLATE utf8mb4_unicode_ci NOT NULL,
    publication INT NOT NULL,
    description TEXT COLLATE utf8mb4_unicode_ci NOT NULL,
    image VARCHAR(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS critiques (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    titre VARCHAR(150) COLLATE utf8mb4_unicode_ci NOT NULL,
    contenu TEXT COLLATE utf8mb4_unicode_ci NOT NULL,
    note INT NOT NULL,
    user_id INT NOT NULL,
    livre_id INT NOT NULL,

    KEY idx_critiques_user_id (user_id),
    KEY idx_critiques_livre_id (livre_id),

    CONSTRAINT fk_critiques_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_critiques_livres
        FOREIGN KEY (livre_id)
        REFERENCES livres(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS likes (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    critique_id INT NOT NULL,

    UNIQUE KEY uq_likes_user_critique (user_id, critique_id),
    KEY idx_likes_critique_id (critique_id),

    CONSTRAINT fk_likes_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_likes_critiques
        FOREIGN KEY (critique_id)
        REFERENCES critiques(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reponses (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    critique_id INT NOT NULL,
    parent_id INT DEFAULT NULL,
    user_id INT NOT NULL,
    contenu TEXT COLLATE utf8mb4_unicode_ci NOT NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,

    KEY idx_reponses_critique_id (critique_id),
    KEY idx_reponses_parent_id (parent_id),
    KEY idx_reponses_user_id (user_id),

    CONSTRAINT fk_reponses_critiques
        FOREIGN KEY (critique_id)
        REFERENCES critiques(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_reponses_parent
        FOREIGN KEY (parent_id)
        REFERENCES reponses(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_reponses_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS likes_reponses (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    reponse_id INT NOT NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY uq_likes_reponses_user_reponse (user_id, reponse_id),
    KEY idx_likes_reponses_reponse_id (reponse_id),

    CONSTRAINT fk_likes_reponses_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_likes_reponses_reponses
        FOREIGN KEY (reponse_id)
        REFERENCES reponses(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS demandes_critiques (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    motivation TEXT COLLATE utf8mb4_unicode_ci NOT NULL,
    statut ENUM('en_attente', 'acceptee', 'refusee') COLLATE utf8mb4_unicode_ci
        DEFAULT 'en_attente',
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,

    KEY idx_demandes_critiques_user_id (user_id),

    CONSTRAINT fk_demandes_critiques_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    reponse_id INT NOT NULL,
    lu TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY uq_notifications_user_reponse (user_id, reponse_id),
    KEY idx_notifications_reponse_id (reponse_id),

    CONSTRAINT fk_notifications_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_notifications_reponses
        FOREIGN KEY (reponse_id)
        REFERENCES reponses(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;