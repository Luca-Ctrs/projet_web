/* ======================================================
   AGORA - EASTER EGG SOUTH PARK
   ====================================================== */

const kenny = document.getElementById("perso");
const imageKenny = kenny.querySelector("img");

const replique = document.getElementById("replique");
const scene = document.querySelector(".scene");

let kennyMort = false;


/* ======================================================
   1. PRECHARGEMENT DE L'IMAGE
   ====================================================== */

const imageMort = new Image();

imageMort.src = "../Images/secret/personnage_mort.png";


/* ======================================================
   2. ANIMATION DES GOUTTES DE SANG
   ====================================================== */

function animationSang() {

    const positionKenny = kenny.getBoundingClientRect();
    const positionScene = scene.getBoundingClientRect();

    const origineX =
        positionKenny.left
        - positionScene.left
        + positionKenny.width / 2;

    const origineY =
        positionKenny.top
        - positionScene.top
        + positionKenny.height * 0.55;

    const nombreGouttes = 14;

    for (let i = 0; i < nombreGouttes; i++) {

        const goutte = document.createElement("span");

        goutte.classList.add("goutte-sang");

        goutte.setAttribute("aria-hidden", "true");

        goutte.style.left =
            `${origineX + Math.random() * 20 - 10}px`;

        goutte.style.top =
            `${origineY + Math.random() * 15}px`;

        const deplacement =
            (Math.random() - 0.5)
            * positionKenny.width * 1.2;

        const chute =
            positionKenny.height
            * (0.25 + Math.random() * 0.25);

        goutte.style.setProperty(
            "--deplacement",
            `${deplacement}px`
        );

        goutte.style.setProperty(
            "--chute",
            `${chute}px`
        );

        goutte.style.animationDelay =
            `${Math.random() * 0.15}s`;

        scene.appendChild(goutte);

        setTimeout(() => {

            goutte.remove();

        }, 1200);

    }

}


/* ======================================================
   3. INTERACTION AVEC KENNY
   ====================================================== */

kenny.addEventListener("click", () => {

    if (kennyMort) {

        return;

    }

    kennyMort = true;

    imageKenny.src =
        "../Images/secret/personnage_mort.png";

    imageKenny.alt = "Kenny mort";

    kenny.classList.add("mort");

    replique.style.visibility = "visible";

    animationSang();

});