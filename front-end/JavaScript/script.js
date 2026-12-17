
// ======================================================
// AGORA - FRONT-END
// ======================================================

// VARIABLES GENERALES

const $ = id => document.getElementById(id);

let livres = [];
let critiques = [];
let page = 1;
let etatCatalogue = "chargement";

const LIVRES_PAR_PAGE = 4;
const API = "http://localhost/test%20projet/back-end/PhP";


// ======================================================
// FONCTIONS UTILITAIRES
// ======================================================

function net(texte) {
    return String(texte ?? "")
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase();
}

function sur(texte) {
    return String(texte ?? "")
        .replace(/[&<>"']/g, caractere =>
            `&#${caractere.charCodeAt(0)};`
        );
}


// ======================================================
// SYSTEME DE NOTATION
// ======================================================

function kopecks(note) {

    if (note === null || note === undefined || note === "") {
        return '<span class="small">Non noté</span>';
    }

    const valeur = Math.max(0, Math.min(5, Number(note) || 0));

    return `
        <span class="kopecks" role="img"
              aria-label="${valeur} kopecks sur 5">
            ${[1, 2, 3, 4, 5].map(i => `
                <svg class="${i > valeur ? "vide" : ""}">
                    <use href="#kopeck"/>
                </svg>
            `).join("")}
        </span>
    `;
}


// ======================================================
// GESTION DES COUVERTURES
// ======================================================

function sources(livre) {
    return [
        livre.image
            ? `${API}/../image/livres/${encodeURIComponent(livre.image)}`
            : null,

        livre.id != null
            ? `${API}/../image/livres/${encodeURIComponent(livre.id)}.jpg`
            : null,

        livre.ean_gf
            ? `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(livre.ean_gf)}-L.jpg?default=false`
            : null
    ].filter(Boolean);
}

function poser(bouton, livre, liste = sources(livre)) {

    if (!liste.length) return;

    const image = new Image();
    image.alt = `${livre.titre}, ${livre.auteur}`;

    image.onload = () => bouton.append(image);

    image.onerror = () => {
        poser(bouton, livre, liste.slice(1));
    };

    image.src = liste[0];
}


// ======================================================
// AFFICHAGE DES MESSAGES
// ======================================================

function afficherMessage(titre, message) {

    if (!$("liste") || !$("pages")) return;

    $("liste").innerHTML = `
        <div class="catalogue-message">
            <h4>${sur(titre)}</h4>
            <p>${sur(message)}</p>
        </div>
    `;

    $("pages").innerHTML = "";
}


// ======================================================
// FILTRAGE DES AUTEURS
// ======================================================

function chargerAuteurs() {

    const auteurs = [
        ...new Set(
            livres.flatMap(livre =>
                String(livre.auteur ?? "")
                    .split(" et ")
                    .map(auteur => auteur.trim())
                    .filter(Boolean)
            )
        )
    ].sort((a, b) => a.localeCompare(b, "fr"));

    if (!$("auteur")) return;

    $("auteur").innerHTML = `
        <option value="">Tous les auteurs</option>
    `;

    auteurs.forEach(auteur => {

        const option = document.createElement("option");

        option.value = auteur;
        option.textContent = auteur;

        $("auteur").append(option);
    });
}


// ======================================================
// FILTRAGE DES GENRES
// ======================================================

function chargerEpoques() {

    const genres = [
        ...new Set(
            livres
                .map(livre => livre.genre)
                .filter(Boolean)
        )
    ];

    if (!$("cat")) return;

    $("cat").innerHTML = `
        <option value="">Tous les genres</option>
    `;

    genres.sort((a, b) => a.localeCompare(b, "fr"));

    genres.forEach(genre => {

        const option = document.createElement("option");

        option.value = genre;
        option.textContent = genre;

        $("cat").append(option);
    });
}


// ======================================================
// AFFICHAGE DU CATALOGUE
// ======================================================

function afficher() {

    if (!$("liste") || !$("pages") || !$("compteur")) return;

    if (etatCatalogue === "chargement") {

        $("compteur").textContent = "Chargement...";

        afficherMessage(
            "Chargement du catalogue",
            "Les œuvres sont en cours de récupération."
        );

        return;
    }

    if (etatCatalogue === "erreur") {

        $("compteur").textContent = "Catalogue indisponible";

        afficherMessage(
            "Catalogue indisponible",
            "La bibliothèque n'est pas encore accessible."
        );

        return;
    }

    const recherche = $("q") ? net($("q").value) : "";
    const genre = $("cat") ? $("cat").value : "";
    const auteur = $("auteur") ? $("auteur").value : "";
    const tri = $("tri") ? $("tri").value : "";

    const resultats = livres.filter(livre => {

        const texte = net(
            String(livre.titre ?? "") + " " +
            String(livre.auteur ?? "")
        );

        const correspondRecherche = texte.includes(recherche);
        const correspondGenre = !genre || livre.genre === genre;

        const correspondAuteur =
            !auteur ||
            String(livre.auteur ?? "")
                .split(" et ")
                .map(nom => nom.trim())
                .includes(auteur);

        return correspondRecherche &&
            correspondGenre &&
            correspondAuteur;
    });

    resultats.sort((a, b) => {

        switch (tri) {

            case "note":
                return (Number(b.note) || 0) -
                    (Number(a.note) || 0);

            case "annee": {

                const publicationA =
                    a.publication == null || a.publication === ""
                        ? Infinity
                        : Number(a.publication);

                const publicationB =
                    b.publication == null || b.publication === ""
                        ? Infinity
                        : Number(b.publication);

                return publicationA - publicationB;
            }

            case "auteur":
                return String(a.auteur ?? "")
                    .localeCompare(String(b.auteur ?? ""), "fr");

            default:
                return String(a.titre ?? "")
                    .localeCompare(String(b.titre ?? ""), "fr");
        }
    });

    $("compteur").textContent =
        `${resultats.length} œuvre${resultats.length > 1 ? "s" : ""}`;

    if (resultats.length === 0) {

        afficherMessage(
            "Aucune œuvre",
            "Rien sur cette étagère. Essaie un autre nom."
        );

        return;
    }

    const total = Math.ceil(resultats.length / LIVRES_PAR_PAGE);

    page = Math.max(1, Math.min(page, total));

    const debut = (page - 1) * LIVRES_PAR_PAGE;

    const visibles = resultats.slice(
        debut,
        debut + LIVRES_PAR_PAGE
    );

    $("liste").innerHTML = visibles.map((livre, i) => `

        <div class="col">

            <button class="livre"
                    data-i="${i}"
                    type="button">

                <span class="d-block p-2 fs-4">
                    ${sur(livre.titre)}
                    <br>
                    <small>${sur(livre.auteur)}</small>
                </span>

            </button>

            <div class="mt-2 fs-5 lh-sm">
                ${sur(livre.titre)}
            </div>

            <div class="small opacity-75 mb-1">
                ${sur(livre.auteur)}
            </div>

            ${kopecks(livre.note)}

        </div>

    `).join("");

    document.querySelectorAll(".livre").forEach(bouton => {

        const livre = visibles[bouton.dataset.i];

        bouton.onclick = () => {
            window.location.href =
                `critiques.html?id=${encodeURIComponent(livre.id)}`;
        };

        poser(bouton, livre);
    });

    $("pages").innerHTML = Array.from(
        { length: total },
        (_, i) => `
            <li class="page-item ${i + 1 === page ? "active" : ""}">
                <button class="page-link"
                        type="button"
                        data-p="${i + 1}"
                        ${i + 1 === page ? 'aria-current="page"' : ""}>
                    ${i + 1}
                </button>
            </li>
        `
    ).join("");
}


// ======================================================
// AFFICHAGE DES CRITIQUES
// ======================================================

function afficherCritiques() {

    const zone = $("commentaires");

    if (!zone) return;

    if (!critiques.length) {

        zone.innerHTML = `
            <p class="commentaires-message">
                Aucune critique disponible pour le moment.
            </p>
        `;

        return;
    }

    zone.innerHTML = critiques.map(critique => `

        <div class="critique">

            <h3>${sur(critique.titre)}</h3>

            <p>Livre : ${sur(critique.titre_livre)}</p>

            <p>${sur(critique.contenu)}</p>

            <p>Note : ${sur(critique.note)}/5</p>

            <p>Publié par : ${sur(critique.nom)}</p>

        </div>

    `).join("");
}


// ======================================================
// EVENEMENTS DE RECHERCHE
// ======================================================

if ($("q")) {

    $("q").addEventListener("input", () => {
        page = 1;
        afficher();
    });
}


// ======================================================
// EVENEMENTS DE FILTRAGE
// ======================================================

["cat", "auteur", "tri"].forEach(id => {

    if ($(id)) {

        $(id).addEventListener("change", () => {
            page = 1;
            afficher();
        });
    }
});


// ======================================================
// PAGINATION
// ======================================================

if ($("pages")) {

    $("pages").addEventListener("click", evenement => {

        const bouton = evenement.target.closest("[data-p]");

        if (!bouton) return;

        page = Number(bouton.dataset.p);

        afficher();
    });
}


// ======================================================
// CHARGEMENT DES LIVRES
// ======================================================

async function chargerLivres() {

    etatCatalogue = "chargement";
    afficher();

    try {

        const reponse = await fetch(
            `${API}/api/livres.php`,
            {
                credentials: "include"
            }
        );

        if (!reponse.ok) {
            throw new Error(`Erreur HTTP : ${reponse.status}`);
        }

        const donnees = await reponse.json();

        if (!Array.isArray(donnees.livres) ||
            !Array.isArray(donnees.critiques)) {

            throw new Error("Le format des données est incorrect.");
        }

        livres = donnees.livres.filter(livre =>
            livre !== null &&
            typeof livre === "object" &&
            typeof livre.titre === "string" &&
            typeof livre.auteur === "string"
        );

        critiques = donnees.critiques;

        etatCatalogue = "pret";
        page = 1;

        chargerAuteurs();
        chargerEpoques();

        afficher();
        afficherCritiques();

    } catch (erreur) {

        console.error("Impossible de charger le catalogue :", erreur);

        livres = [];
        critiques = [];

        etatCatalogue = "erreur";

        afficher();
        afficherCritiques();
    }
}


// ======================================================
// CONNEXION ET INSCRIPTION
// ======================================================

const authModalElement = $("authModal");
const connexionBtn = $("connexionBtn");
const inscriptionBtn = $("inscriptionBtn");
const authModalTitle = $("authModalTitle");
const loginForm = $("loginForm");
const registerForm = $("registerForm");
const authMessage = $("authMessage");


// ======================================================
// AFFICHAGE DU PROFIL UTILISATEUR
// ======================================================

function afficherUtilisateurConnecte() {

    const utilisateurEnregistre =
        sessionStorage.getItem("agoraUtilisateur");

    const authButtons = $("authButtons");
    const userArea = $("userArea");

    if (!utilisateurEnregistre) {

        if (authButtons) {
            authButtons.classList.remove("d-none");
        }

        if (userArea) {
            userArea.classList.add("d-none");
            userArea.classList.remove("d-flex");
        }

        return;
    }

    try {

        const utilisateur = JSON.parse(utilisateurEnregistre);

        if (!utilisateur.nom) return;

        if (authButtons) {
            authButtons.classList.add("d-none");
        }

        if (userArea) {
            userArea.classList.remove("d-none");
            userArea.classList.add("d-flex");
        }

        if ($("profileName")) {
            $("profileName").textContent = utilisateur.nom;
        }

        const photo = utilisateur.photo ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(utilisateur.nom)}&background=E9D7C2&color=60452F`;

        if ($("profileImage")) {
            $("profileImage").src = photo;
        }

        if ($("profileImageMenu")) {
            $("profileImageMenu").src = photo;
        }

    } catch (erreur) {

        console.error("Erreur profil :", erreur);

        sessionStorage.removeItem("agoraUtilisateur");
    }
}


// ======================================================
// VERIFICATION DE LA SESSION PHP
// ======================================================

async function verifierSession() {

    try {

        const reponse = await fetch(
            `${API}/log/session.php`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        if (!reponse.ok) {
            throw new Error(`Erreur HTTP : ${reponse.status}`);
        }

        const resultat = await reponse.json();

        if (resultat.connecte && resultat.utilisateur) {

            sessionStorage.setItem(
                "agoraUtilisateur",
                JSON.stringify(resultat.utilisateur)
            );

        } else {

            sessionStorage.removeItem("agoraUtilisateur");
        }

        afficherUtilisateurConnecte();

    } catch (erreur) {

        console.error("Erreur de vérification de session :", erreur);

        sessionStorage.removeItem("agoraUtilisateur");
        afficherUtilisateurConnecte();
    }
}

verifierSession();


// ======================================================
// OUVERTURE DES FORMULAIRES
// ======================================================

if (
    authModalElement &&
    connexionBtn &&
    inscriptionBtn &&
    authModalTitle &&
    loginForm &&
    registerForm
) {

    const authModal = new bootstrap.Modal(authModalElement);

    connexionBtn.addEventListener("click", function () {

        authModalTitle.textContent = "Connexion";

        loginForm.classList.remove("d-none");
        registerForm.classList.add("d-none");

        if (authMessage) {
            authMessage.textContent = "";
        }

        authModal.show();
    });

    inscriptionBtn.addEventListener("click", function () {

        authModalTitle.textContent = "Inscription";

        registerForm.classList.remove("d-none");
        loginForm.classList.add("d-none");

        if (authMessage) {
            authMessage.textContent = "";
        }

        authModal.show();
    });
}


// ======================================================
// INSCRIPTION
// ======================================================

if (registerForm && authMessage) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        authMessage.textContent = "Inscription en cours...";
        authMessage.className = "mb-3";

        try {

            const reponse = await fetch(
                `${API}/log/inscription.php`,
                {
                    method: "POST",
                    body: new FormData(registerForm),
                    credentials: "include"
                }
            );

            const resultat = await reponse.json();

            authMessage.textContent = resultat.message;

            authMessage.classList.add(
                reponse.ok ? "text-success" : "text-danger"
            );

            if (reponse.ok && resultat.success) {
                registerForm.reset();
            }

        } catch (erreur) {

            console.error("Erreur inscription :", erreur);

            authMessage.textContent =
                "Impossible de contacter le serveur.";

            authMessage.classList.add("text-danger");
        }
    });
}


// ======================================================
// CONNEXION
// ======================================================

if (loginForm && authMessage) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        authMessage.textContent = "Connexion en cours...";
        authMessage.className = "mb-3";

        try {

            const reponse = await fetch(
                `${API}/log/connexion.php`,
                {
                    method: "POST",
                    body: new FormData(loginForm),
                    credentials: "include"
                }
            );

            const resultat = await reponse.json();

            authMessage.textContent = resultat.message;

            authMessage.classList.add(
                reponse.ok ? "text-success" : "text-danger"
            );

            if (reponse.ok && resultat.success) {

                if (resultat.utilisateur) {

                    sessionStorage.setItem(
                        "agoraUtilisateur",
                        JSON.stringify(resultat.utilisateur)
                    );
                }

                loginForm.reset();

                window.location.reload();
            }

        } catch (erreur) {

            console.error("Erreur connexion :", erreur);

            authMessage.textContent =
                "Impossible de contacter le serveur.";

            authMessage.classList.add("text-danger");
        }
    });
}


// ======================================================
// DECONNEXION
// ======================================================

const deconnexionBtn = $("deconnexionBtn");

if (deconnexionBtn) {

    deconnexionBtn.addEventListener("click", async function () {

        try {

            const reponse = await fetch(
                `${API}/log/deconnexion.php`,
                {
                    method: "POST",
                    credentials: "include"
                }
            );

            const resultat = await reponse.json();

            if (!reponse.ok || !resultat.success) {
                throw new Error("La déconnexion a échoué.");
            }

            sessionStorage.removeItem("agoraUtilisateur");

            window.location.reload();

        } catch (erreur) {

            console.error("Erreur déconnexion :", erreur);

            alert(
                "Impossible de se déconnecter. Vérifie le serveur."
            );
        }
    });
}


// ======================================================
// NOTIFICATIONS
// ======================================================

async function chargerNotifications() {

    const liste = $("notificationList");
    const badge = $("notificationBadge");

    if (!liste || !badge) return;

    if (!sessionStorage.getItem("agoraUtilisateur")) {

        badge.classList.add("d-none");

        liste.innerHTML = `
            <p class="text-muted small mb-0">
                Connecte-toi pour voir tes notifications.
            </p>
        `;

        return;
    }

    try {

        const reponse = await fetch(
            `${API}/api/notifications.php`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        if (!reponse.ok) {
            throw new Error(`Erreur HTTP : ${reponse.status}`);
        }

        const resultat = await reponse.json();

        if (!resultat.success) {
            throw new Error(resultat.message || "Erreur de notifications.");
        }

        const notifications = resultat.notifications || [];
        const nonLues = Number(resultat.non_lues) || 0;

        badge.textContent = nonLues;
        badge.classList.toggle("d-none", nonLues === 0);

        if (notifications.length === 0) {

            liste.innerHTML = `
                <p class="text-muted small mb-0">
                    Tu n'as pas encore de notifications.
                </p>
            `;

            return;
        }

        liste.innerHTML = notifications.map(notification => `

            <div class="notification-item border-bottom py-2"
                 data-id="${Number(notification.id)}"
                 style="${Number(notification.lu) === 0 ? 'font-weight:bold;' : ''}">

                <p class="small mb-1">
                    ${sur(notification.nom_auteur)}
                    a répondu à ta critique :
                    ${sur(notification.titre_critique)}
                </p>

                <p class="small text-muted mb-1">
                    ${sur(notification.contenu)}
                </p>

                <a class="small notification-lien"
                   href="critiques.html?id=${encodeURIComponent(notification.livre_id)}">
                    Voir la discussion
                </a>

            </div>

        `).join("");

    } catch (erreur) {

        console.error("Erreur notifications :", erreur);

        liste.innerHTML = `
            <p class="text-danger small mb-0">
                Impossible de charger les notifications.
            </p>
        `;
    }
}


// ======================================================
// MARQUER UNE NOTIFICATION COMME LUE
// ======================================================

if ($("notificationList")) {

    $("notificationList").addEventListener("click", async function (event) {

        const lien = event.target.closest(".notification-lien");

        if (!lien) return;

        event.preventDefault();

        const notification = lien.closest(".notification-item");

        if (!notification) return;

        const notificationId = notification.dataset.id;
        const destination = lien.href;

        const donnees = new FormData();

        donnees.append("notification_id", notificationId);

        try {

            const reponse = await fetch(
                `${API}/api/notifications.php`,
                {
                    method: "POST",
                    body: donnees,
                    credentials: "include"
                }
            );

            const resultat = await reponse.json();

            if (!reponse.ok || !resultat.success) {
                throw new Error(
                    resultat.message || "Impossible de marquer la notification comme lue."
                );
            }

            await chargerNotifications();

        } catch (erreur) {

            console.error("Erreur lors du marquage de la notification :", erreur);
        }

        window.location.href = destination;
    });
}


// ======================================================
// CHARGEMENT DES NOTIFICATIONS
// ======================================================

document.addEventListener("DOMContentLoaded", async function () {

    await verifierSession();
    await chargerNotifications();

});

if ($("notificationBtn")) {

    $("notificationBtn").addEventListener("click", chargerNotifications);
}


// ======================================================
// INITIALISATION DU SITE
// ======================================================

chargerLivres();
