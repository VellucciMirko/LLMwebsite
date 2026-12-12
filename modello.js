/* Dentro il modello: attenzione e temperatura */

/* ========== ELEMENTI DELLA PAGINA ========== */
const scatolaAttenzione = document.getElementById("fraseAttenzione");
const infoAttenzione = document.getElementById("infoAttenzione");
const cursoreTemperatura = document.getElementById("temperatura");
const valoreTemperatura = document.getElementById("valoreTemperatura");
const barreTemperatura = document.getElementById("barreTemperatura");
const bottoneEstrai = document.getElementById("pulsanteEstrai");
const uscitaEstrazione = document.getElementById("risultatoEstrazione");


/* ========== 4. ATTENZIONE ========== */

const parole = ["Il", "gatto", "non", "ha", "bevuto", "il", "latte", "perché", "era", "troppo", "caldo"];

// Pesi inventati per alcune parole (la chiave e' il numero della parola)
const pesi = {
    1: [0.4, 0.6],
    4: [0.05, 0.38, 0.2, 0.17, 0.2],
    6: [0.03, 0.1, 0.05, 0.07, 0.3, 0.25, 0.2],
    8: [0.02, 0.13, 0.02, 0.02, 0.07, 0.03, 0.46, 0.09, 0.16],
    10: [0.01, 0.05, 0.01, 0.01, 0.04, 0.01, 0.38, 0.04, 0.17, 0.2, 0.08]
};

const spiegazioni = {
    8: "«era» punta soprattutto su «latte»: è il latte a essere caldo, non il gatto. È il tipo di collegamento che l'attenzione rende possibile.",
    10: "«caldo» si lega a «latte» e a «era», che insieme dicono che cosa è caldo.",
    4: "«bevuto» guarda «gatto» (chi beve) e se stesso.",
    6: "«latte» si appoggia al verbo «bevuto» e all'articolo «il».",
    1: "Il secondo token vede solo «Il» e se stesso."
};

// Pesi della parola numero i. Per le altre parole: piu' una parola e' vicina, piu' pesa.
function calcolaPesi(i) {
    if (pesi[i] !== undefined) {
        return pesi[i];
    }
    const risultato = [];
    let somma = 0;
    for (let j = 0; j <= i; j++) {
        const valore = Math.exp(-(i - j) / 1.5);
        risultato.push(valore);
        somma = somma + valore;
    }
    for (let j = 0; j < risultato.length; j++) {
        risultato[j] = risultato[j] / somma;
    }
    return risultato;
}

let parolaScelta = 8;

function mostraAttenzione() {
    scatolaAttenzione.textContent = "";
    const p = calcolaPesi(parolaScelta);

    // il peso piu' grande serve per scegliere l'intensita' del colore
    let massimo = 0;
    for (let j = 0; j < p.length; j++) {
        if (p[j] > massimo) {
            massimo = p[j];
        }
    }

    for (let j = 0; j < parole.length; j++) {
        const bottone = document.createElement("button");
        bottone.type = "button";
        const piccolo = document.createElement("small");

        if (j === parolaScelta) {
            bottone.className = "scelto";
        } else if (j > parolaScelta) {
            bottone.className = "nascosto";
        }

        if (j <= parolaScelta) {
            // piu' il peso e' alto, piu' il colore e' intenso (il colore cambia da solo con il tema)
            const intensita = p[j] / massimo * 85;
            bottone.style.backgroundColor = "rgba(var(--principale-rgb), " + (intensita / 100) + ")";
            if (intensita > 45) {
                bottone.style.color = "var(--testo-principale)";
            } else {
                bottone.style.color = "var(--testo)";
            }
            piccolo.textContent = Math.round(p[j] * 100) + "%";
        } else {
            piccolo.textContent = "nascosto";
        }

        bottone.appendChild(document.createTextNode(parole[j]));
        bottone.appendChild(piccolo);
        bottone.addEventListener("click", function () {
            parolaScelta = j;
            mostraAttenzione();
        });
        scatolaAttenzione.appendChild(bottone);
    }

    let spiegazione = spiegazioni[parolaScelta];
    if (spiegazione === undefined) {
        spiegazione = "Senza una relazione marcata, i pesi si concentrano sui token vicini.";
    }
    infoAttenzione.textContent = spiegazione + " I token a destra restano nascosti per la maschera causale.";
}

mostraAttenzione();


/* ========== 6. TEMPERATURA ========== */

// [parola, punteggio]
const candidati = [["Parigi", 6.2], ["una", 3.4], ["Lione", 3.0], ["Roma", 2.4], ["la", 2.2]];

// Trasforma i punteggi in probabilita' (softmax) usando la temperatura scelta
function calcolaProbabilita(valoreScelto) {
    let massimo = candidati[0][1];
    for (let i = 1; i < candidati.length; i++) {
        if (candidati[i][1] > massimo) {
            massimo = candidati[i][1];
        }
    }

    const valori = [];
    let somma = 0;
    for (let i = 0; i < candidati.length; i++) {
        const v = Math.exp((candidati[i][1] - massimo) / valoreScelto);
        valori.push(v);
        somma = somma + v;
    }

    const probabilita = [];
    for (let i = 0; i < valori.length; i++) {
        probabilita.push(valori[i] / somma);
    }
    return probabilita;
}

function mostraTemperatura() {
    const valoreScelto = parseFloat(cursoreTemperatura.value);
    valoreTemperatura.textContent = valoreScelto.toFixed(1);

    const probabilita = calcolaProbabilita(valoreScelto);
    barreTemperatura.textContent = "";
    for (let i = 0; i < candidati.length; i++) {
        barreTemperatura.appendChild(creaRiga(candidati[i][0], probabilita[i], false));
    }
    uscitaEstrazione.textContent = "";
}

function estraiVenti() {
    const valoreScelto = parseFloat(cursoreTemperatura.value);
    const probabilita = calcolaProbabilita(valoreScelto);

    // coppie [parola, probabilita'] per la funzione estrai
    const opzioni = [];
    for (let i = 0; i < candidati.length; i++) {
        opzioni.push([candidati[i][0], probabilita[i]]);
    }

    uscitaEstrazione.textContent = "";
    for (let k = 0; k < 20; k++) {
        const token = document.createElement("span");
        token.className = "token";
        token.textContent = estrai(opzioni);
        uscitaEstrazione.appendChild(token);
    }
}

cursoreTemperatura.addEventListener("input", mostraTemperatura);
bottoneEstrai.addEventListener("click", estraiVenti);
mostraTemperatura();
