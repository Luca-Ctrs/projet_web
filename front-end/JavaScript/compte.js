
const API = "http://localhost/test%20projet/back-end/PhP";

const formulaire = document.getElementById("formDemandeCritique");
const message = document.getElementById("messageDemande");

const formulaireCompte = document.getElementById("formCompte");
const messageCompte = document.getElementById("messageCompte");

const champNom = document.getElementById("nom");
const champMail = document.getElementById("mail");
const roleUtilisateur = document.getElementById("roleUtilisateur");

const champPhoto = document.getElementById("nouvellePhoto");
const photoProfil = document.getElementById("photoProfil");


// ==========================================
// CHARGER LES INFORMATIONS DU COMPTE
// ==========================================

async function chargerCompte() {

    try {

        const reponse = await fetch(`${API}/log/session.php`, {
            credentials: "include",
            cache: "no-store"
        });

        const donnees = await reponse.json();

        if (!donnees.connecte || !donnees.utilisateur) {

            roleUtilisateur.textContent = "Non connecté";
            champNom.value = "";
            champMail.value = "";

            return;
        }

        const utilisateur = donnees.utilisateur;

        champNom.value = utilisateur.nom ?? "";
        champMail.value = utilisateur.mail ?? "";

        const roles = {
            utilisateur: "Utilisateur",
            critique: "Critique",
            administrateur: "Administrateur"
        };

        roleUtilisateur.textContent =
            roles[utilisateur.role] || utilisateur.role;

        if (photoProfil && utilisateur.photo_profil) {
            photoProfil.src = utilisateur.photo_profil;
        }

    } catch (erreur) {

        console.error("Erreur de chargement du compte :", erreur);

        roleUtilisateur.textContent = "Erreur de chargement";
    }
}


// ==========================================
// MODIFIER L'ADRESSE MAIL
// ==========================================

if (formulaireCompte) {

    formulaireCompte.addEventListener("submit", async function (event) {

        event.preventDefault();

        const donnees = new FormData();

        donnees.append("mail", champMail.value.trim());

        try {

            const reponse = await fetch(`${API}/api/modifier_compte.php`, {
                method: "POST",
                body: donnees,
                credentials: "include"
            });

            const resultat = await reponse.json();

            messageCompte.textContent = resultat.message;

            messageCompte.style.color = resultat.success
                ? "#8fd694"
                : "#ff8585";

        } catch (erreur) {

            messageCompte.textContent =
                "Impossible de contacter le serveur.";

            messageCompte.style.color = "#ff8585";

            console.error(erreur);
        }
    });
}


// ==========================================
// DEMANDER À DEVENIR CRITIQUE
// ==========================================

if (formulaire) {

    formulaire.addEventListener("submit", async function (event) {

        event.preventDefault();

        const motivation =
            document.getElementById("motivation").value.trim();

        const donnees = new FormData();

        donnees.append("motivation", motivation);

        try {

            const reponse = await fetch(
                `${API}/api/demander_critique.php`,
                {
                    method: "POST",
                    body: donnees,
                    credentials: "include"
                }
            );

            const resultat = await reponse.json();

            message.textContent = resultat.message;

            if (resultat.success) {

                message.style.color = "#8fd694";
                formulaire.reset();

            } else {

                message.style.color = "#ff8585";
            }

        } catch (erreur) {

            message.textContent =
                "Impossible de contacter le serveur.";

            message.style.color = "#ff8585";

            console.error(erreur);
        }
    });
}


// ==========================================
// MODIFIER LA PHOTO DE PROFIL
// ==========================================

if (champPhoto) {

    champPhoto.addEventListener("change", async function () {

        const photo = champPhoto.files[0];

        if (!photo) return;

        const formatsAutorises = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!formatsAutorises.includes(photo.type)) {

            alert("Choisis une image JPG, PNG ou WEBP.");

            champPhoto.value = "";

            return;
        }

        if (photo.size > 5 * 1024 * 1024) {

            alert("La photo ne doit pas dépasser 5 Mo.");

            champPhoto.value = "";

            return;
        }

        const donnees = new FormData();

        donnees.append("photo", photo);

        try {

            const reponse = await fetch(
                `${API}/api/modifier_photo.php`,
                {
                    method: "POST",
                    body: donnees,
                    credentials: "include"
                }
            );

            const resultat = await reponse.json();

            if (!reponse.ok || !resultat.success) {

                throw new Error(
                    resultat.message ||
                    "Erreur lors du changement de photo."
                );
            }

            if (photoProfil) {
                photoProfil.src = resultat.photo;
            }

            alert("Ta photo de profil a été mise à jour !");

        } catch (erreur) {

            console.error(erreur);

            alert(
                erreur.message ||
                "Impossible de modifier la photo."
            );
        }
    });
}


// ==========================================
// LANCER AU CHARGEMENT
// ==========================================

chargerCompte();
