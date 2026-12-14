// ======================================================
// AGORA - PAGE SECRETE
// ======================================================


// Récupération des éléments HTML.

const personnage = document.getElementById("perso");

const imagePersonnage = personnage.querySelector("img");

const replique = document.getElementById("replique");


// Préchargement de la seconde image.

const imageMort = new Image();

imageMort.src = "../Images/secret/personnage_mort.png";


// Interaction avec Kenny.

personnage.addEventListener("click", () => {

    // Remplacement de l'image du personnage.

    imagePersonnage.src = imageMort.src;

    imagePersonnage.alt = "Kenny mort";


    // Affichage de la réplique.

    replique.style.visibility = "visible";


    // Modification de l'accessibilité du bouton.

    personnage.setAttribute("aria-label", "Kenny est mort");

});