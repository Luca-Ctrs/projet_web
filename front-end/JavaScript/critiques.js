
// ======================================================
// AGORA - PAGE DES CRITIQUES ET DISCUSSIONS
// ======================================================

const $ = id => document.getElementById(id);

const API = "http://localhost/test%20projet/back-end/PhP/api";


// ======================================================
// OUTILS
// ======================================================

function sur(texte) {
    return String(texte ?? "")
        .replace(/[&<>"']/g, caractere =>
            `&#${caractere.charCodeAt(0)};`
        );
}


function formaterDate(date) {

    if (!date) return "";

    const valeur = new Date(date.replace(" ", "T"));

    if (Number.isNaN(valeur.getTime())) return "";

    return valeur.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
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

        // Récupération des livres
        const reponseLivres = await fetch(`${API}/livres.php`);

        if (!reponseLivres.ok) {
            throw new Error("Impossible de récupérer les livres.");
        }

        const donneesLivres = await reponseLivres.json();


        // Récupération des critiques et des réponses
        const reponseDiscussions = await fetch(
            `${API}/discussions.php`,
            {
                credentials: "include"
            }
        );

        if (!reponseDiscussions.ok) {
            throw new Error("Impossible de récupérer les discussions.");
        }

        const donneesDiscussions = await reponseDiscussions.json();


        // Recherche du livre
        const livre = donneesLivres.livres.find(
            element => String(element.id) === String(livreId)
        );

        if (!livre) {

            $("titreLivre").textContent = "Livre introuvable";

            $("informationsLivre").textContent =
                "Cette œuvre n'existe pas dans le catalogue.";

            $("listeCritiques").innerHTML = "";

            return;
        }


        // ==================================================
        // INFORMATIONS DU LIVRE
        // ==================================================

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


        // ==================================================
        // FILTRER LES CRITIQUES DU LIVRE
        // ==================================================

        const critiques = donneesDiscussions.critiques.filter(
            critique => String(critique.livre_id) === String(livreId)
        );

        const reponses = donneesDiscussions.reponses || [];

        afficherCritiques(critiques, reponses);


    } catch (erreur) {

        console.error("Erreur de chargement :", erreur);

        $("titreLivre").textContent = "Erreur de chargement";

        $("informationsLivre").textContent =
            "Impossible de récupérer les informations du livre.";

        $("listeCritiques").innerHTML = `
            <p class="text-danger">
                Impossible de charger les discussions.
            </p>
        `;
    }
}


// ======================================================
// CONSTRUIRE LES REPONSES IMBRIQUEES
// ======================================================

function construireArbre(reponses) {

    const arbre = [];
    const index = {};

    // Préparer chaque réponse
    reponses.forEach(reponse => {

        index[reponse.id] = {
            ...reponse,
            enfants: []
        };

    });


    // Relier les réponses à leur parent
    reponses.forEach(reponse => {

        const element = index[reponse.id];

        if (
            reponse.parent_id !== null &&
            reponse.parent_id !== "" &&
            index[reponse.parent_id]
        ) {

            index[reponse.parent_id].enfants.push(element);

        } else {

            arbre.push(element);

        }

    });

    return arbre;
}


// ======================================================
// AFFICHER UNE REPONSE ET SES ENFANTS
// ======================================================

function afficherUneReponse(reponse) {

    const enfantsHTML = reponse.enfants
        .map(enfant => afficherUneReponse(enfant))
        .join("");

    return `

        <div class="reponse border-start ps-3 mt-3">

            <div class="p-2">

                <strong>${sur(reponse.nom)}</strong>

                <p class="mb-1">
                    ${sur(reponse.contenu)}
                </p>

                <small class="text-muted">
                    ${sur(formaterDate(reponse.created_at))}
                </small>

            </div>

            ${enfantsHTML}

        </div>

    `;
}


// ======================================================
// AFFICHER LES CRITIQUES
// ======================================================

function afficherCritiques(critiques, toutesLesReponses) {

    const zone = $("listeCritiques");

    if (!critiques.length) {

        zone.innerHTML = `

            <p class="commentaires-message">
                Aucune critique pour cette œuvre pour le moment.
            </p>

        `;

        return;
    }


    zone.innerHTML = critiques.map(critique => {

        // Réponses associées à cette critique
        const reponsesCritique = toutesLesReponses.filter(
            reponse =>
                String(reponse.critique_id) === String(critique.id)
        );

        // Construction de l'arbre des réponses
        const arbre = construireArbre(reponsesCritique);

        const reponsesHTML = arbre
            .map(reponse => afficherUneReponse(reponse))
            .join("");


        return `

            <article class="critique mb-4 p-3 border rounded">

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

                <div class="discussion mt-4">

                    <h4 class="h5">
                        Discussion
                    </h4>

                    ${reponsesHTML || `
                        <p class="text-muted">
                            Aucune réponse pour le moment.
                        </p>
                    `}

                </div>

            </article>

        `;

    }).join("");

}


// ======================================================
// INITIALISATION
// ======================================================

chargerCritiques();
