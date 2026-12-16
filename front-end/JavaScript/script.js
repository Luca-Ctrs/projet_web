
// ======================================================
// AGORA - FRONT-END
// Les données du catalogue proviennent du back-end.
// ======================================================


// ======================================================
// VARIABLES GENERALES
// ======================================================

const $ = id => document.getElementById(id);

let livres = [];
let critiques = [];
let page = 1;
let etatCatalogue = "chargement";

const LIVRES_PAR_PAGE = 4;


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
// SYSTEME DE NOTATION EN KOPECKS
// ======================================================

function kopecks(note) {

    if (note === null || note === undefined || note === "") {
        return '<span class="small">Non noté</span>';
    }

    const valeur = Math.max(
        0,
        Math.min(5, Number(note) || 0)
    );

    return `

        <span class="kopecks"
              role="img"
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
            ? `http://localhost/test%20projet/back-end/image/livres/${encodeURIComponent(livre.image)}`
            : null,

        livre.id != null
            ? `http://localhost/test%20projet/back-end/image/livres/${encodeURIComponent(livre.id)}.jpg`
            : null,

        livre.ean_gf
            ? `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(livre.ean_gf)}-L.jpg?default=false`
            : null

    ].filter(Boolean);

}


function poser(bouton, livre, liste = sources(livre)) {

    if (!liste.length) {
        return;
    }

    const image = new Image();

    image.alt = `${livre.titre}, ${livre.auteur}`;

    image.onload = () => {
        bouton.append(image);
    };

    image.onerror = () => {
        poser(bouton, livre, liste.slice(1));
    };

    image.src = liste[0];

}


// ======================================================
// AFFICHAGE DES MESSAGES DU CATALOGUE
// ======================================================

function afficherMessage(titre, message) {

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


    $("auteur").innerHTML = `

        <option value="">
            Tous les auteurs
        </option>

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


    $("cat").innerHTML = `

        <option value="">
            Tous les genres
        </option>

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


    const recherche = net($("q").value);

    const genre = $("cat").value;

    const auteur = $("auteur").value;

    const tri = $("tri").value;


    const resultats = livres.filter(livre => {

        const texte = net(

            String(livre.titre ?? "")

            + " "

            + String(livre.auteur ?? "")

        );

        const correspondRecherche =
            texte.includes(recherche);

        const correspondGenre =
            !genre || livre.genre === genre;

        const correspondAuteur =
            !auteur ||
            String(livre.auteur ?? "")
                .split(" et ")
                .map(nom => nom.trim())
                .includes(auteur);

        return correspondRecherche
            && correspondGenre
            && correspondAuteur;

    });


    resultats.sort((a, b) => {

        switch (tri) {

            case "note":

                return (Number(b.note) || 0)
                    - (Number(a.note) || 0);


            case "annee": {

                const publicationA = a.publication == null || a.publication === ""
                    ? Infinity
                    : Number(a.publication);

                const publicationB = b.publication == null || b.publication === ""
                    ? Infinity
                    : Number(b.publication);

                if (publicationA === publicationB) {
                    return 0;
                }

                return publicationA - publicationB;

            }


            case "auteur":

                return String(a.auteur ?? "")
                    .localeCompare(
                        String(b.auteur ?? ""),
                        "fr"
                    );


            default:

                return String(a.titre ?? "")
                    .localeCompare(
                        String(b.titre ?? ""),
                        "fr"
                    );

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


    const total = Math.ceil(
        resultats.length / LIVRES_PAR_PAGE
    );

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

                    <small>
                        ${sur(livre.auteur)}
                    </small>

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

            ouvrirFiche(livre);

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
// FICHE DETAILLEE D'UNE OEUVRE
// ======================================================

function ouvrirFiche(livre) {

    let date = "Date non renseignée";

    if (livre.publication != null && livre.publication !== "") {

        const annee = Number(livre.publication);

        if (Number.isFinite(annee)) {

            date = annee < 0

                ? `vers ${Math.abs(annee)} av. J.-C.`

                : String(annee);

        } else {

            date = livre.publication;

        }

    }


    $("ft").textContent = livre.titre;


    $("fc").innerHTML = `

        <p>
            <strong>Auteur :</strong>
            ${sur(livre.auteur)}
        </p>

        <p>
            <strong>Date de publication :</strong>
            ${sur(date)}
        </p>

        <p>
            <strong>Genre :</strong>
            ${sur(livre.genre || "Non renseigné")}
        </p>

        <p>
            <strong>Présentation de l'œuvre :</strong>
        </p>

        <p>
            ${sur(livre.description || "Présentation indisponible.")}
        </p>

        ${kopecks(livre.note)}

    `;


    bootstrap.Modal

        .getOrCreateInstance($("fiche"))

        .show();

}


// ======================================================
// AFFICHAGE DES CRITIQUES
// ======================================================

function afficherCritiques() {

    const zone = $("commentaires");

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

            <p>
                Livre : ${sur(critique.titre_livre)}
            </p>

            <p>${sur(critique.contenu)}</p>

            <p>Note : ${sur(critique.note)}/5</p>

            <p>Publié par : ${sur(critique.nom)}</p>

        </div>

    `).join("");

}


// ======================================================
// EVENEMENTS DE RECHERCHE
// ======================================================

$("q").addEventListener("input", () => {

    page = 1;

    afficher();

});


// ======================================================
// EVENEMENTS DE FILTRAGE
// ======================================================

["cat", "auteur", "tri"].forEach(id => {

    $(id).addEventListener("change", () => {

        page = 1;

        afficher();

    });

});


// ======================================================
// EVENEMENTS DE PAGINATION
// ======================================================

$("pages").addEventListener("click", evenement => {

    const bouton = evenement.target.closest("[data-p]");

    if (!bouton) {
        return;
    }

    page = Number(bouton.dataset.p);

    afficher();

});


// ======================================================
// MENTIONS J'AIME
// Fonctionnement local en attendant le back-end.
// ======================================================

$("commentaires").addEventListener("click", evenement => {

    const bouton = evenement.target.closest(".aime");

    if (!bouton) {
        return;
    }

    const compteur = bouton.querySelector("span");

    if (!compteur) {
        return;
    }

    const actif = bouton.classList.toggle("active");

    bouton.setAttribute("aria-pressed", actif);

    compteur.textContent = Math.max(

        0,

        (Number(compteur.textContent) || 0)

        + (actif ? 1 : -1)

    );

});


// ======================================================
// COMMUNICATION AVEC LE BACK-END
// ======================================================

async function chargerLivres() {

    etatCatalogue = "chargement";

    afficher();


    try {

        const reponse = await fetch(
            "http://localhost/test%20projet/back-end/PhP/api/livres.php"
        );


        if (!reponse.ok) {

            throw new Error(
                `Erreur HTTP : ${reponse.status}`
            );

        }


        const donnees = await reponse.json();


        if (!Array.isArray(donnees.livres) ||
            !Array.isArray(donnees.critiques)) {

            throw new Error(
                "Le format des données est incorrect."
            );

        }


        livres = donnees.livres.filter(livre =>

            livre !== null

            && typeof livre === "object"

            && typeof livre.titre === "string"

            && typeof livre.auteur === "string"

        );

        critiques = donnees.critiques;


        etatCatalogue = "pret";

        page = 1;

        chargerAuteurs();

        chargerEpoques();

        afficher();

        afficherCritiques();


    } catch (erreur) {

        console.error(
            "Impossible de charger le catalogue :",
            erreur
        );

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


    // OUVRIR LA CONNEXION

    connexionBtn.addEventListener("click", function () {

        authModalTitle.textContent = "Connexion";

        loginForm.classList.remove("d-none");

        registerForm.classList.add("d-none");

        if (authMessage) {
            authMessage.textContent = "";
        }

        authModal.show();

    });


    // OUVRIR L'INSCRIPTION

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
// TRAITEMENT DE L'INSCRIPTION
// ======================================================

if (registerForm && authMessage) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        authMessage.textContent = "Inscription en cours...";

        authMessage.className = "mb-3";


        try {

            const reponse = await fetch(
                "http://localhost/test%20projet/back-end/PhP/log/inscription.php",
                {
                    method: "POST",
                    body: new FormData(registerForm)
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
// TRAITEMENT DE LA CONNEXION
// ======================================================

if (loginForm && authMessage) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        authMessage.textContent = "Connexion en cours...";

        authMessage.className = "mb-3";


        try {

            const reponse = await fetch(
                "http://localhost/test%20projet/back-end/PhP/log/connexion.php",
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

                loginForm.reset();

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
// INITIALISATION DU SITE
// ======================================================

chargerLivres();
