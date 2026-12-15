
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

// Normalisation des recherches :
// suppression des accents et des majuscules.

function net(texte) {

    return String(texte ?? "")
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase();

}


// Protection des données affichées dans le HTML.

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

        // Adresse de la couverture fournie par le back-end.

        livre.couverture_url,

        // Image locale associée à l'identifiant du livre.

        livre.id != null
            ? `../Images/couvertures/${encodeURIComponent(livre.id)}.jpg`
            : null,

        // Couverture Open Library si un ISBN est fourni.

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
// FILTRAGE DES EPOQUES
// ======================================================

function chargerEpoques() {

    const epoques = [

        ...new Set(

            livres
                .map(livre => livre.epoque)
                .filter(Boolean)

        )

    ];

    const ordre = [
        "Antiquité",
        "Moyen Âge",
        "Moderne",
        "Contemporaine"
    ];


    epoques.sort((a, b) => {

        const indexA = ordre.includes(a)
            ? ordre.indexOf(a)
            : ordre.length;

        const indexB = ordre.includes(b)
            ? ordre.indexOf(b)
            : ordre.length;

        return indexA - indexB;

    });


    $("cat").innerHTML = `

        <option value="">
            Toutes les époques
        </option>

    `;


    epoques.forEach(epoque => {

        const option = document.createElement("option");

        option.value = epoque;
        option.textContent = epoque;

        $("cat").append(option);

    });

}


// ======================================================
// AFFICHAGE DU CATALOGUE
// ======================================================

function afficher() {

    // Vérification de l'état du catalogue.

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


    // Récupération des filtres sélectionnés.

    const recherche = net($("q").value);

    const epoque = $("cat").value;

    const auteur = $("auteur").value;

    const tri = $("tri").value;


    // Recherche et filtrage.

    const resultats = livres.filter(livre => {

        const texte = net(

            String(livre.titre ?? "")

            + " "

            + String(livre.auteur ?? "")

        );

        const correspondRecherche =
            texte.includes(recherche);

        const correspondEpoque =
            !epoque || livre.epoque === epoque;

        const correspondAuteur =
            !auteur ||
            String(livre.auteur ?? "")
                .split(" et ")
                .map(nom => nom.trim())
                .includes(auteur);

        return correspondRecherche
            && correspondEpoque
            && correspondAuteur;

    });


    // Tri des œuvres.

    resultats.sort((a, b) => {

        switch (tri) {

            case "note":

                return (Number(b.note) || 0)
                    - (Number(a.note) || 0);


            case "annee": {

                const anneeA = a.annee == null || a.annee === ""
                    ? Infinity
                    : Number(a.annee);

                const anneeB = b.annee == null || b.annee === ""
                    ? Infinity
                    : Number(b.annee);

                if (anneeA === anneeB) {
                    return 0;
                }

                return anneeA - anneeB;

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


    // Compteur des œuvres.

    $("compteur").textContent =

        `${resultats.length} œuvre${resultats.length > 1 ? "s" : ""}`;


    // Vérification des résultats.

    if (resultats.length === 0) {

        afficherMessage(
            "Aucune œuvre",
            "Rien sur cette étagère. Essaie un autre nom."
        );

        return;

    }


    // Calcul de la pagination.

    const total = Math.ceil(
        resultats.length / LIVRES_PAR_PAGE
    );

    page = Math.max(1, Math.min(page, total));

    const debut = (page - 1) * LIVRES_PAR_PAGE;

    const visibles = resultats.slice(
        debut,
        debut + LIVRES_PAR_PAGE
    );


    // Génération des cartes des œuvres.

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


    // Interaction avec les cartes.

    document.querySelectorAll(".livre").forEach(bouton => {

        const livre = visibles[bouton.dataset.i];

        bouton.onclick = () => {

            ouvrirFiche(livre);

        };

        poser(bouton, livre);

    });


    // Génération des boutons de pagination.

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

    if (livre.annee != null && livre.annee !== "") {

        const annee = Number(livre.annee);

        if (Number.isFinite(annee)) {

            date = annee < 0

                ? `vers ${Math.abs(annee)} av. J.-C.`

                : String(annee);

        }

    }


    $("ft").textContent = livre.titre;


    $("fc").innerHTML = `

        <p>

            <strong>Auteur :</strong>

            ${sur(livre.auteur)}

        </p>


        <p>

            <strong>Date :</strong>

            ${sur(date)}

        </p>


        <p>

            <strong>Époque :</strong>

            ${sur(livre.epoque || "Non renseignée")}

        </p>


        <p>

            <strong>Présentation de l'œuvre :</strong>

        </p>


        <p>

            ${sur(livre.resume || "Présentation indisponible.")}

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

        // Connexion à l'API PHP sur WAMP.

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


        // Les œuvres et les critiques proviennent du back-end.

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
// INITIALISATION DU SITE
// ======================================================

chargerLivres();
