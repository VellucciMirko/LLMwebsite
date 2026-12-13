let fraseInizio = document.getElementById("fraseIniziale");
let barreInizio = document.getElementById("barreIniziali");
let bottoneGenera = document.getElementById("pulsanteGenera");
let bottoneRicomincia = document.getElementById("pulsanteRicomincia");

/* MODELLO IN MINIATURA */
// Per ogni parola: le parole che possono seguire e la loro probabilita'
let modello = {
    "Il": [["gatto", 0.42], ["cielo", 0.28], ["mare", 0.20], ["treno", 0.10]],
    "gatto": [["dorme", 0.36], ["guarda", 0.24], ["salta", 0.22], ["miagola", 0.18]],
    "cielo": [["è", 0.6], ["diventa", 0.4]],
    "mare": [["è", 0.55], ["brilla", 0.45]],
    "treno": [["parte", 0.5], ["arriva", 0.5]],
    "è": [["blu", 0.45], ["calmo", 0.3], ["grande", 0.25]],
    "diventa": [["scuro", 0.55], ["rosa", 0.45]],
    "dorme": [["sul", 0.4], ["tutto", 0.3], [".", 0.3]],
    "guarda": [["la", 0.5], ["fuori", 0.5]],
    "salta": [["sul", 0.5], ["via", 0.5]],
    "miagola": [[".", 0.6], ["forte", 0.4]],
    "sul": [["divano", 0.6], ["tetto", 0.4]],
    "la": [["luna", 0.5], ["pioggia", 0.5]],
    "tutto": [["giorno", 1]],
    "brilla": [[".", 0.5], ["sotto", 0.5]],
    "sotto": [["il", 1]],
    "il": [["sole", 1]],
    "parte": [["subito", 0.5], [".", 0.5]],
    "arriva": [["tardi", 0.5], [".", 0.5]],

    // parole dopo le quali la frase finisce: l'unica scelta e' il punto
    "blu": [[".", 1]],
    "calmo": [[".", 1]],
    "grande": [[".", 1]],
    "scuro": [[".", 1]],
    "rosa": [[".", 1]],
    "via": [[".", 1]],
    "forte": [[".", 1]],
    "fuori": [[".", 1]],
    "divano": [[".", 1]],
    "tetto": [[".", 1]],
    "luna": [[".", 1]],
    "pioggia": [[".", 1]],
    "giorno": [[".", 1]],
    "sole": [[".", 1]],
    "subito": [[".", 1]],
    "tardi": [[".", 1]]
};

let frase = ["Il"];

// Scrive nella pagina le parole della frase, una dopo l'altra
function mostraParole() {
    fraseInizio.textContent = "";
    for (let i = 0; i < frase.length; i++) {
        let token = document.createElement("code");
        token.className = "token";
        token.textContent = frase[i];
        fraseInizio.appendChild(token);
    }
}

// Mostra le barre delle parole che possono venire dopo l'ultima
function mostraBarre() {
    barreInizio.textContent = "";
    let ultima = frase[frase.length - 1];

    if (ultima === ".") {
        // la frase e' finita: niente barre, solo un messaggio
        bottoneGenera.disabled = true;
        let messaggio = document.createElement("p");
        messaggio.className = "nota";
        messaggio.textContent = "Frase completata. Premi «Ricomincia» per un'altra estrazione.";
        barreInizio.appendChild(messaggio);
    } else {
        // una riga cliccabile per ogni parola possibile
        bottoneGenera.disabled = false;
        let opzioni = modello[ultima];
        for (let i = 0; i < opzioni.length; i++) {
            let parola = opzioni[i][0];
            let riga = creaRiga(parola, opzioni[i][1], true);
            riga.addEventListener("click", () => aggiungiParola(parola));
            barreInizio.appendChild(riga);
        }
    }
}

function mostraFrase() {
    mostraParole();
    mostraBarre();
}

// Aggiunge una parola alla frase e aggiorna la pagina
function aggiungiParola(parola) {
    frase.push(parola);
    mostraFrase();
}

// Il pulsante è spento quando la frase è finita, quindi qui la frase non è mai completa
function generaParola() {
    let ultima = frase[frase.length - 1];
    aggiungiParola(estrai(modello[ultima]));
}

function ricomincia() {
    frase = ["Il"];
    mostraFrase();
}

bottoneGenera.addEventListener("click", generaParola);
bottoneRicomincia.addEventListener("click", ricomincia);
mostraFrase();