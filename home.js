/* Home: modello in miniatura */

/* ========== ELEMENTI DELLA PAGINA ========== */
const fraseInizio = document.getElementById("fraseIniziale");
const barreInizio = document.getElementById("barreIniziali");
const bottoneGenera = document.getElementById("pulsanteGenera");
const bottoneRicomincia = document.getElementById("pulsanteRicomincia");


/* ========== 1. MODELLO IN MINIATURA ========== */

// Per ogni parola: le parole che possono seguire e la loro probabilita'
const modello = {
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
    "arriva": [["tardi", 0.5], [".", 0.5]]
};

let frase = ["Il"];

// Le parole che possono seguire una parola (se non ci sono, solo il punto)
function opzioniDopo(parola) {
    let opzioni = modello[parola];
    if (opzioni === undefined) {
        opzioni = [[".", 1]];
    }
    return opzioni;
}

function mostraFrase() {
    fraseInizio.textContent = "";
    barreInizio.textContent = "";

    for (let i = 0; i < frase.length; i++) {
        const token = document.createElement("span");
        token.className = "token";
        token.textContent = frase[i];
        fraseInizio.appendChild(token);
    }

    const ultima = frase[frase.length - 1];
    if (ultima === ".") {
        bottoneGenera.disabled = true;
        const messaggio = document.createElement("p");
        messaggio.className = "nota";
        messaggio.textContent = "Frase completata. Premi «Ricomincia» per un'altra estrazione.";
        barreInizio.appendChild(messaggio);
        return;
    }

    bottoneGenera.disabled = false;
    const opzioni = opzioniDopo(ultima);
    for (let i = 0; i < opzioni.length; i++) {
        const parola = opzioni[i][0];
        const riga = creaRiga(parola, opzioni[i][1], true);
        riga.addEventListener("click", function () {
            frase.push(parola);
            mostraFrase();
        });
        barreInizio.appendChild(riga);
    }
}

function generaParola() {
    const ultima = frase[frase.length - 1];
    if (ultima === ".") {
        return;
    }
    frase.push(estrai(opzioniDopo(ultima)));
    mostraFrase();
}

function ricomincia() {
    frase = ["Il"];
    mostraFrase();
}

bottoneGenera.addEventListener("click", generaParola);
bottoneRicomincia.addEventListener("click", ricomincia);
mostraFrase();
