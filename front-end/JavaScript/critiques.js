
const $ = id => document.getElementById(id);

const API = "http://localhost/test%20projet/back-end/PhP/api";
const SESSION_API = "http://localhost/test%20projet/back-end/PhP/log/session.php";

let utilisateurConnecte = false;
let roleUtilisateur = null;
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

// NOUVEAU : DATE ET HEURE DE PUBLICATION

function formaterDateHeure(date) {
    if (!date) return "Date inconnue";

    const valeur = new Date(date.replace(" ", "T"));

    if (Number.isNaN(valeur.getTime())) {
        return "Date inconnue";
    }

    return valeur.toLocaleString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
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

        const reponse = await fetch(SESSION_API, {
            method: "GET",
            credentials: "include",
            cache: "no-store"
        });

        if (!reponse.ok) {
            throw new Error("Impossible de vérifier la session.");
        }

        const donnees = await reponse.json();

        utilisateurConnecte =
            donnees.connecte === true ||
            donnees.connecte === 1 ||
            donnees.connecte === "1" ||
            donnees.connecte === "true";

        roleUtilisateur = utilisateurConnecte
            ? donnees.utilisateur.role
            : null;

    } catch (erreur) {

        console.error("Erreur de session :", erreur);
        utilisateurConnecte = false;
        roleUtilisateur = null;
    }
}


// ======================================================
// FORMULAIRE POUR PUBLIER UNE CRITIQUE
// ======================================================

function afficherFormulaireCritique() {

    const zone = $("zoneEcritureCritique");

    if (!zone) return;

    if (
        !utilisateurConnecte ||
        (
            roleUtilisateur !== "critique" &&
            roleUtilisateur !== "administrateur"
        )
    ) {
        zone.innerHTML = "";
        return;
    }

    zone.innerHTML = `
        <div class="bloc-publication-critique mt-5 p-4 border rounded">

            <h2 class="mb-3">Publier ma propre critique</h2>

            <p class="text-muted">
                Partage ton avis sur ce livre avec les autres lecteurs.
            </p>

            <form id="formulaireNouvelleCritique">

                <div class="mb-3">
                    <label for="titreNouvelleCritique" class="form-label">
                        Titre de ta critique
                    </label>

                    <input
                        type="text"
                        id="titreNouvelleCritique"
                        name="titre"
                        class="form-control"
                        maxlength="150"
                        placeholder="Donne un titre à ta critique..."
                        required
                    >
                </div>

                <div class="mb-3">
                    <label for="noteNouvelleCritique" class="form-label">
                        Ta note sur 5
                    </label>

                    <select
                        id="noteNouvelleCritique"
                        name="note"
                        class="form-select"
                        required
                    >
                        <option value="">Choisir une note</option>
                        <option value="1">1/5</option>
                        <option value="2">2/5</option>
                        <option value="3">3/5</option>
                        <option value="4">4/5</option>
                        <option value="5">5/5</option>
                    </select>
                </div>

                <div class="mb-3">
                    <label for="contenuNouvelleCritique" class="form-label">
                        Ta critique
                    </label>

                    <textarea
                        id="contenuNouvelleCritique"
                        name="contenu"
                        class="form-control"
                        rows="6"
                        maxlength="10000"
                        placeholder="Écris ton avis sur ce livre..."
                        required
                    ></textarea>
                </div>

                <button
                    type="submit"
                    class="btn btn-dark"
                    id="boutonPublierCritique"
                >
                    Publier ma critique
                </button>

                <p id="messageNouvelleCritique" class="mt-3"></p>

            </form>
        </div>
    `;

    $("formulaireNouvelleCritique").addEventListener(
        "submit",
        publierCritique
    );
}


// ======================================================
// ENREGISTRER UNE NOUVELLE CRITIQUE
// ======================================================

async function publierCritique(event) {

    event.preventDefault();

    if (!utilisateurConnecte) {
        alert("Tu dois être connecté pour publier une critique.");
        return;
    }

    if (
        roleUtilisateur !== "critique" &&
        roleUtilisateur !== "administrateur"
    ) {
        alert("Tu n'as pas les droits pour publier une critique.");
        return;
    }

    const titre = $("titreNouvelleCritique").value.trim();
    const contenu = $("contenuNouvelleCritique").value.trim();
    const note = $("noteNouvelleCritique").value;

    const message = $("messageNouvelleCritique");
    const bouton = $("boutonPublierCritique");

    if (!titre || !contenu || !note) {
        message.textContent = "Remplis tous les champs.";
        return;
    }

    const donnees = new FormData();

    donnees.append("livre_id", livreId);
    donnees.append("titre", titre);
    donnees.append("contenu", contenu);
    donnees.append("note", note);

    bouton.disabled = true;
    bouton.textContent = "Publication...";

    try {

        const reponse = await fetch(`${API}/ajouter_critique.php`, {
            method: "POST",
            body: donnees,
            credentials: "include"
        });

        const resultat = await reponse.json();

        if (!reponse.ok || !resultat.success) {
            throw new Error(
                resultat.message || "Impossible de publier la critique."
            );
        }

        message.textContent = "Ta critique a été publiée avec succès !";
        $("formulaireNouvelleCritique").reset();

        await chargerCritiques();

    } catch (erreur) {

        console.error(erreur);
        message.textContent = erreur.message;

    } finally {

        bouton.disabled = false;
        bouton.textContent = "Publier ma critique";
    }
}


// ======================================================
// CHARGEMENT DES DONNEES
// ======================================================

async function chargerCritiques() {

    if (!livreId) {
        $("titreLivre").textContent = "Aucun livre sélectionné";
        return;
    }

    try {

        const reponseLivres = await fetch(`${API}/livres.php`, {
            credentials: "include"
        });

        const donneesLivres = await reponseLivres.json();

        const reponseDiscussions = await fetch(
            `${API}/discussions.php`,
            { credentials: "include" }
        );

        const donneesDiscussions = await reponseDiscussions.json();

        const livre = donneesLivres.livres.find(
            element => String(element.id) === String(livreId)
        );

        if (!livre) {
            $("titreLivre").textContent = "Livre introuvable";
            return;
        }

        $("titreLivre").textContent = livre.titre;

        $("informationsLivre").innerHTML = `
            <p><strong>Auteur :</strong> ${sur(livre.auteur)}</p>
            <p><strong>Genre :</strong> ${sur(livre.genre || "Non renseigné")}</p>
            <p><strong>Publication :</strong> ${sur(livre.publication || "Non renseignée")}</p>
            <p><strong>Présentation :</strong> ${sur(livre.description || "Aucune présentation disponible.")}</p>
        `;

        afficherFormulaireCritique();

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

    const identifiant =
        `form-${critiqueId}-${parentId || "principal"}`;

    if (!utilisateurConnecte) {
        return `
            <p class="text-muted small mt-2">
                Connecte-toi pour participer à la discussion.
            </p>
        `;
    }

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

    const contenu = formulaire.querySelector("textarea").value.trim();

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
                resultat.message || "Impossible de publier la réponse."
            );
        }

        formulaireOuvert = null;
        zonePrincipaleOuverte = null;

        await chargerCritiques();

    } catch (erreur) {

        console.error(erreur);
        alert(erreur.message);

        bouton.disabled = false;
        bouton.textContent = "Publier";
    }
}


// ======================================================
// LIKER UNE CRITIQUE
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
            throw new Error(resultat.message || "Erreur de like.");
        }

        const critique = bouton.closest(".critique");
        const compteur = critique.querySelector(".nombre-likes");

        const aime = resultat.aime === true;

        bouton.classList.toggle("like-actif", aime);
        bouton.setAttribute("aria-pressed", String(aime));

        bouton.innerHTML = aime ? "❤️ J'aime" : "🤍 J'aime";
        compteur.textContent = resultat.nombre_likes;

    } catch (erreur) {

        console.error(erreur);
        alert(erreur.message);

    } finally {

        bouton.disabled = false;
    }
}


// ======================================================
// LIKER UNE REPONSE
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
            throw new Error(resultat.message || "Erreur de like.");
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

        console.error(erreur);
        alert(erreur.message);

    } finally {

        bouton.disabled = false;
    }
}


// ======================================================
// AFFICHER UNE REPONSE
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
                    ${sur(formaterDateHeure(reponse.created_at))}
                </small>

                <div class="zone-likes-reponse mt-2">

                    <button
                        type="button"
                        class="btn btn-sm like-btn ${utilisateurAime ? "like-actif" : ""}"
                        aria-pressed="${utilisateurAime}"
                        onclick="gererLikeReponse(${reponse.id}, this)"
                    >
                        ${utilisateurAime ? "❤️ J'aime" : "🤍 J'aime"}
                    </button>

                    <span class="ms-2">
                        <strong class="nombre-likes-reponse">${nombreLikes}</strong>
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

                ${formulaireReponse(critiqueId, reponse.id, true)}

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

    if (!zone) return;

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

                <p>${sur(critique.contenu)}</p>

                <p>
                    <strong>Note :</strong>
                    ${sur(critique.note)}/5
                </p>

                <p>
                    <strong>Publié par :</strong>
                    ${sur(critique.nom)}
                </p>

                <p class="date-publication">
                    <strong>Publié le :</strong>
                    ${sur(formaterDateHeure(critique.created_at))}
                </p>

                <div class="zone-likes mb-3">

                    <button
                        type="button"
                        class="btn btn-sm like-btn ${utilisateurAime ? "like-actif" : ""}"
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

                    <h4 class="h5">Discussion</h4>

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
