
// ======================================================
// AGORA - PAGE DES CRITIQUES ET DISCUSSIONS
// ======================================================

const $ = id => document.getElementById(id);

const API = "http://localhost/test%20projet/back-end/PhP/api";

let utilisateurConnecte = false;
let formulaireOuvert = null;
let zonePrincipaleOuverte = null;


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
// VERIFIER LA SESSION
// ======================================================

async function verifierSession() {

    try {

        const reponse = await fetch(
            `${API}/../log/session.php`,
            { credentials: "include" }
        );

        const donnees = await reponse.json();

        utilisateurConnecte = donnees.connecte === true;

    } catch (erreur) {

        console.error("Erreur de session :", erreur);
        utilisateurConnecte = false;

    }
}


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

        const reponseLivres = await fetch(`${API}/livres.php`);

        if (!reponseLivres.ok) {
            throw new Error("Impossible de récupérer les livres.");
        }

        const donneesLivres = await reponseLivres.json();


        const reponseDiscussions = await fetch(
            `${API}/discussions.php`,
            { credentials: "include" }
        );

        if (!reponseDiscussions.ok) {
            throw new Error("Impossible de récupérer les discussions.");
        }

        const donneesDiscussions = await reponseDiscussions.json();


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


        // INFORMATIONS DU LIVRE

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


        // FILTRER LES CRITIQUES DU LIVRE

        const critiques = donneesDiscussions.critiques.filter(
            critique => String(critique.livre_id) === String(livreId)
        );

        const reponses = donneesDiscussions.reponses || [];


        formulaireOuvert = null;
        zonePrincipaleOuverte = null;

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

    reponses.forEach(reponse => {

        index[reponse.id] = {
            ...reponse,
            enfants: []
        };

    });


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
// CREER UN FORMULAIRE DE REPONSE
// ======================================================

function formulaireReponse(critiqueId, parentId = "", masque = false) {

    if (!utilisateurConnecte) {

        return `
            <p class="text-muted small">
                Connecte-toi pour participer à la discussion.
            </p>
        `;
    }

    const identifiant =
        `form-${critiqueId}-${parentId || "principal"}`;

    return `

        <form
            class="formulaire-reponse mt-2"
            id="${identifiant}"
            style="${masque ? "display:none;" : ""}"
            onsubmit="publierReponse(event, ${critiqueId}, ${parentId || "null"})"
        >

            <textarea
                class="form-control mb-2"
                name="contenu"
                rows="2"
                maxlength="3000"
                placeholder="Écris ta réponse..."
                required
            ></textarea>

            <button type="submit" class="btn btn-sm btn-dark">
                Publier
            </button>

        </form>

    `;
}


// ======================================================
// GERER LES FORMULAIRES
// ======================================================

function afficherMasquerFormulaire(identifiant) {

    const formulaire = document.getElementById(identifiant);

    if (!formulaire) return;

    const morceaux = identifiant.split("-");
    const critiqueId = morceaux[1];

    const formulairePrincipal = document.getElementById(
        `zone-principale-${critiqueId}`
    );


    if (formulaireOuvert === formulaire) {

        formulaire.style.display = "none";

        if (formulairePrincipal) {
            formulairePrincipal.style.display = "block";
        }

        formulaireOuvert = null;
        zonePrincipaleOuverte = null;

        return;
    }


    if (formulaireOuvert) {
        formulaireOuvert.style.display = "none";
    }


    if (zonePrincipaleOuverte) {
        zonePrincipaleOuverte.style.display = "block";
    }


    if (formulairePrincipal) {
        formulairePrincipal.style.display = "none";
    }


    formulaire.style.display = "block";

    formulaireOuvert = formulaire;
    zonePrincipaleOuverte = formulairePrincipal;
}


// ======================================================
// PUBLIER UNE REPONSE
// ======================================================

async function publierReponse(event, critiqueId, parentId) {

    event.preventDefault();

    const formulaire = event.target;
    const bouton = formulaire.querySelector("button");

    const contenu = formulaire
        .querySelector("textarea")
        .value
        .trim();


    if (!contenu) {
        alert("Écris un message avant de publier.");
        return;
    }


    bouton.disabled = true;
    bouton.textContent = "Publication...";


    const donnees = new FormData();

    donnees.append("critique_id", critiqueId);
    donnees.append("contenu", contenu);


    if (parentId !== null) {
        donnees.append("parent_id", parentId);
    }


    try {

        const reponse = await fetch(`${API}/repondre.php`, {

            method: "POST",
            body: donnees,
            credentials: "include"

        });


        const resultat = await reponse.json();


        if (!reponse.ok || !resultat.success) {
            throw new Error(
                resultat.message || "Impossible de publier."
            );
        }


        formulaireOuvert = null;
        zonePrincipaleOuverte = null;

        await chargerCritiques();


    } catch (erreur) {

        console.error("Erreur de publication :", erreur);

        alert(erreur.message);

        bouton.disabled = false;
        bouton.textContent = "Publier";

    }
}


// ======================================================
// LIKER OU RETIRER UN LIKE SUR UNE CRITIQUE
// ======================================================

async function gererLike(critiqueId, bouton) {

    if (!utilisateurConnecte) {

        alert("Tu dois être connecté pour aimer une critique.");

        return;
    }


    bouton.disabled = true;

    try {

        const donnees = new FormData();

        donnees.append("critique_id", critiqueId);


        const reponse = await fetch(`${API}/like.php`, {

            method: "POST",
            body: donnees,
            credentials: "include"

        });


        const resultat = await reponse.json();


        if (!reponse.ok || !resultat.success) {

            throw new Error(
                resultat.message || "Impossible de modifier le like."
            );

        }


        const critique = bouton.closest(".critique");

        const compteur = critique.querySelector(".nombre-likes");

        const aime = resultat.aime === true;

        bouton.classList.toggle("like-actif", aime);

        bouton.setAttribute("aria-pressed", String(aime));

        bouton.innerHTML = aime
            ? "❤️ J'aime"
            : "🤍 J'aime";

        compteur.textContent = resultat.nombre_likes;


    } catch (erreur) {

        console.error("Erreur de like :", erreur);

        alert(erreur.message);

    } finally {

        bouton.disabled = false;

    }
}


// ======================================================
// LIKER OU RETIRER UN LIKE SUR UNE REPONSE
// ======================================================

async function gererLikeReponse(reponseId, bouton) {

    if (!utilisateurConnecte) {

        alert("Tu dois être connecté pour aimer une réponse.");

        return;
    }


    bouton.disabled = true;

    try {

        const donnees = new FormData();

        donnees.append("reponse_id", reponseId);


        const reponse = await fetch(`${API}/like_reponse.php`, {

            method: "POST",
            body: donnees,
            credentials: "include"

        });


        const resultat = await reponse.json();


        if (!reponse.ok || !resultat.success) {

            throw new Error(
                resultat.message || "Impossible de modifier le like."
            );

        }


        const zoneReponse = bouton.closest(".reponse");

        const compteur = zoneReponse.querySelector(
            ".nombre-likes-reponse"
        );

        const aime = resultat.aime === true;


        bouton.classList.toggle("like-actif", aime);

        bouton.setAttribute("aria-pressed", String(aime));

        bouton.innerHTML = aime ? "❤️ J'aime" : "🤍 J'aime";

        compteur.textContent = resultat.nombre_likes;


    } catch (erreur) {

        console.error("Erreur de like sur la réponse :", erreur);

        alert(erreur.message);

    } finally {

        bouton.disabled = false;

    }
}


// ======================================================
// AFFICHER UNE REPONSE ET SES ENFANTS
// ======================================================

function afficherUneReponse(reponse, critiqueId) {

    const enfantsHTML = reponse.enfants
        .map(enfant => afficherUneReponse(enfant, critiqueId))
        .join("");


    const identifiantFormulaire =
        `form-${critiqueId}-${reponse.id}`;


    const nombreLikes = Number(reponse.nombre_likes) || 0;

    const utilisateurAime = reponse.utilisateur_aime === true;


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


                <div class="zone-likes-reponse mt-2">

                    <button
                        type="button"
                        class="btn btn-sm ${utilisateurAime ? "like-actif" : "btn-outline-danger"}"
                        aria-pressed="${utilisateurAime}"
                        onclick="gererLikeReponse(${reponse.id}, this)"
                    >
                        ${utilisateurAime ? "❤️ J'aime" : "🤍 J'aime"}
                    </button>

                    <span class="ms-2">
                        <strong class="nombre-likes-reponse">
                            ${nombreLikes}
                        </strong>
                        ${nombreLikes > 1 ? "likes" : "like"}
                    </span>

                </div>


                ${utilisateurConnecte ? `

                    <div class="mt-2">

                        <button
                            type="button"
                            class="btn btn-sm btn-outline-secondary"
                            onclick="afficherMasquerFormulaire('${identifiantFormulaire}')"
                        >
                            Répondre
                        </button>

                    </div>

                ` : ""}


                ${formulaireReponse(
                    critiqueId,
                    reponse.id,
                    true
                )}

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


        const reponsesCritique = toutesLesReponses.filter(
            reponse =>
                String(reponse.critique_id) === String(critique.id)
        );


        const arbre = construireArbre(reponsesCritique);


        const reponsesHTML = arbre
            .map(reponse => afficherUneReponse(reponse, critique.id))
            .join("");


        const nombreLikes = Number(critique.nombre_likes) || 0;

        const utilisateurAime = critique.utilisateur_aime === true;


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


                <div class="zone-likes mb-3">

                    <button
                        type="button"
                        class="btn btn-sm ${utilisateurAime ? "like-actif" : "btn-outline-danger"}"
                        aria-pressed="${utilisateurAime}"
                        onclick="gererLike(${critique.id}, this)"
                    >
                        ${utilisateurAime ? "❤️ J'aime" : "🤍 J'aime"}
                    </button>

                    <span class="ms-2">
                        <strong class="nombre-likes">${nombreLikes}</strong>
                        ${nombreLikes > 1 ? "likes" : "like"}
                    </span>

                </div>


                <div class="discussion mt-4">

                    <h4 class="h5">
                        Discussion
                    </h4>


                    ${reponsesHTML || `

                        <p class="text-muted">
                            Aucune réponse pour le moment.
                        </p>

                    `}


                    <div
                        class="mt-3 zone-reponse-principale"
                        id="zone-principale-${critique.id}"
                    >

                        <strong>Participer à la discussion</strong>

                        ${formulaireReponse(critique.id)}

                    </div>

                </div>

            </article>

        `;

    }).join("");

}


// ======================================================
// INITIALISATION
// ======================================================

async function initialiser() {

    await verifierSession();

    await chargerCritiques();

}

initialiser();
