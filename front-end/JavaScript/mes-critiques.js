
// ======================================================
// AGORA - PAGE MES CRITIQUES
// ======================================================

const API = "http://localhost/test%20projet/back-end/PhP";


// ======================================================
// CHARGER LES CRITIQUES DE L'UTILISATEUR
// ======================================================

async function chargerMesCritiques() {

    const zone = document.getElementById("listeMesCritiques");

    try {

        // Vérifier la session
        const sessionReponse = await fetch(
            `${API}/log/session.php`,
            {
                method: "GET",
                credentials: "include",
                cache: "no-store"
            }
        );

        if (!sessionReponse.ok) {
            throw new Error("Impossible de vérifier la session.");
        }

        const session = await sessionReponse.json();

        if (!session.utilisateur) {
            zone.innerHTML = `
                <p class="text-center">
                    Vous devez être connecté pour voir vos critiques.
                </p>
            `;
            return;
        }

        const userId = session.utilisateur.id;


        // Récupérer toutes les critiques
        const reponse = await fetch(
            `${API}/api/discussions.php`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        if (!reponse.ok) {
            throw new Error("Impossible de récupérer les critiques.");
        }

        const donnees = await reponse.json();

        if (!donnees.critiques) {
            throw new Error("Les critiques sont introuvables.");
        }


        // Garder uniquement les critiques de l'utilisateur connecté
        const mesCritiques = donnees.critiques.filter(critique =>
            Number(critique.user_id) === Number(userId)
        );


        // Aucune critique publiée
        if (mesCritiques.length === 0) {
            zone.innerHTML = `
                <p class="text-center">
                    Vous n'avez pas encore publié de critique.
                </p>
            `;
            return;
        }


        // Afficher les cartes
        zone.innerHTML = mesCritiques.map(critique => `

            <div class="carte-critique">

                <h2>
                    ${echapperHTML(critique.titre)}
                </h2>

                <p class="nom-livre-critique">
                    <strong>Livre :</strong>
                    ${echapperHTML(critique.titre_livre)}
                </p>

                <hr>

                <p class="contenu-critique">
                    ${echapperHTML(critique.contenu)}
                </p>

                <p class="note-critique">
                    Note : ${echapperHTML(critique.note)}/5
                </p>

            </div>

        `).join("");


    } catch (erreur) {

        console.error("Erreur de chargement :", erreur);

        zone.innerHTML = `
            <p class="text-center text-danger">
                Impossible de charger vos critiques.
            </p>
        `;
    }
}


// ======================================================
// SECURISER LE TEXTE AFFICHE
// ======================================================

function echapperHTML(texte) {

    const element = document.createElement("div");

    element.textContent = texte ?? "";

    return element.innerHTML;
}


// ======================================================
// LANCER LE CHARGEMENT
// ======================================================

chargerMesCritiques();
