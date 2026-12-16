
// ======================================================
// AGORA - PAGE DES CRITIQUES
// ======================================================

const $ = id => document.getElementById(id);


// ======================================================
// OUTILS
// ======================================================

function sur(texte) {

    return String(texte ?? "")
        .replace(/[&<>"']/g, caractere =>
            `&#${caractere.charCodeAt(0)};`
        );

}


// ======================================================
// IDENTIFIER LE LIVRE
// ======================================================

const parametres = new URLSearchParams(window.location.search);

const livreId = parametres.get("id");


// ======================================================
// CHARGEMENT DES DONNEES
// ======================================================

async function chargerCritiques() {

    if (!livreId) {

        $("titreLivre").textContent = "Aucun livre sélectionné";

        $("informationsLivre").textContent =
            "Retournez au catalogue pour choisir une œuvre.";

        $("listeCritiques").innerHTML = "";

        return;

    }


    try {

        const reponse = await fetch(
            "http://localhost/test%20projet/back-end/PhP/api/livres.php"
        );


        if (!reponse.ok) {
            throw new Error("Erreur serveur");
        }


        const donnees = await reponse.json();


        const livre = donnees.livres.find(
            element => String(element.id) === String(livreId)
        );


        if (!livre) {

            $("titreLivre").textContent = "Livre introuvable";

            $("informationsLivre").textContent =
                "Cette œuvre n'existe pas dans le catalogue.";

            $("listeCritiques").innerHTML = "";

            return;

        }


        // ======================================================
        // INFORMATIONS DU LIVRE
        // ======================================================

        $("titreLivre").textContent = livre.titre;


        $("informationsLivre").innerHTML = `

            <p>
                <strong>Auteur :</strong>
                ${sur(livre.auteur)}
            </p>

            <p>
                <strong>Genre :</strong>
                ${sur(livre.genre || "Non renseigné")}
            </p>

            <p>
                <strong>Publication :</strong>
                ${sur(livre.publication || "Non renseignée")}
            </p>

            <p>
                <strong>Présentation :</strong>
                ${sur(livre.description || "Aucune présentation disponible.")}
            </p>

            <p>
                <strong>Note moyenne :</strong>
                ${livre.note
                    ? Number(livre.note).toFixed(1) + "/5"
                    : "Pas encore noté"}
            </p>

        `;


        // ======================================================
        // RECUPERATION DES CRITIQUES DU LIVRE
        // ======================================================

        const critiques = donnees.critiques.filter(
            critique => String(critique.livre_id) === String(livreId)
        );


        afficherCritiques(critiques);


    } catch (erreur) {

        console.error(erreur);

        $("titreLivre").textContent = "Erreur de chargement";

        $("informationsLivre").textContent =
            "Impossible de récupérer les informations du livre.";

        $("listeCritiques").innerHTML = "";

    }

}


// ======================================================
// AFFICHER LES CRITIQUES
// ======================================================

function afficherCritiques(critiques) {

    const zone = $("listeCritiques");


    if (!critiques.length) {

        zone.innerHTML = `

            <p class="commentaires-message">
                Aucune critique pour cette œuvre pour le moment.
            </p>

        `;

        return;

    }


    zone.innerHTML = critiques.map(critique => `

        <article class="critique mb-4 p-3">

            <h3>${sur(critique.titre)}</h3>

            <p>
                ${sur(critique.contenu)}
            </p>

            <p>
                <strong>Note :</strong>
                ${sur(critique.note)}/5
            </p>

            <p>
                <strong>Publié par :</strong>
                ${sur(critique.nom)}
            </p>

        </article>

    `).join("");

}


// ======================================================
// INITIALISATION
// ======================================================

chargerCritiques();
