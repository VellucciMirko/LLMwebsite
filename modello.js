/* Dentro il modello: temperatura */

/* ========== ELEMENTI DELLA PAGINA ========== */
let cursoreTemperatura = document.getElementById("temperatura");
let valoreTemperatura = document.getElementById("valoreTemperatura");
let barreTemperatura = document.getElementById("barreTemperatura");
let bottoneEstrai = document.getElementById("pulsanteEstrai");
let uscitaEstrazione = document.getElementById("risultatoEstrazione");


/* ========== 6. TEMPERATURA ========== */

// [parola, punteggio]
let candidati = [["Parigi", 6.2], ["una", 3.4], ["Lione", 3.0], ["Roma", 2.4], ["la", 2.2]];

// Trasforma i punteggi in probabilita' (softmax) usando la temperatura scelta
function calcolaProbabilita(valoreScelto) {
    let massimo = candidati[0][1];
    for (let i = 1; i < candidati.length; i++) {
        if (candidati[i][1] > massimo) {
            massimo = candidati[i][1];
        }
    }

    let numeroE = 2.718; // numero di Nepero (e), circa 2.718
    let valori = [];
    let somma = 0;
    for (let i = 0; i < candidati.length; i++) {
        // e elevato a (punteggio - massimo) / temperatura
        let v = numeroE ** ((candidati[i][1] - massimo) / valoreScelto);
        valori.push(v);
        somma = somma + v;
    }

    let probabilita = [];
    for (let i = 0; i < valori.length; i++) {
        probabilita.push(valori[i] / somma);
    }
    return probabilita;
}

function mostraTemperatura() {
    let valoreScelto = parseFloat(cursoreTemperatura.value);
    valoreTemperatura.textContent = valoreScelto.toFixed(1);

    let probabilita = calcolaProbabilita(valoreScelto);
    barreTemperatura.textContent = "";
    for (let i = 0; i < candidati.length; i++) {
        barreTemperatura.appendChild(creaRiga(candidati[i][0], probabilita[i], false));
    }
    uscitaEstrazione.textContent = "";
}

function estraiVenti() {
    let valoreScelto = parseFloat(cursoreTemperatura.value);
    let probabilita = calcolaProbabilita(valoreScelto);

    // coppie [parola, probabilita'] per la funzione estrai
    let opzioni = [];
    for (let i = 0; i < candidati.length; i++) {
        opzioni.push([candidati[i][0], probabilita[i]]);
    }

    uscitaEstrazione.textContent = "";
    for (let k = 0; k < 20; k++) {
        let token = document.createElement("code");
        token.className = "token";
        token.textContent = estrai(opzioni);
        uscitaEstrazione.appendChild(token);
    }
}

cursoreTemperatura.addEventListener("input", mostraTemperatura);
bottoneEstrai.addEventListener("click", estraiVenti);
mostraTemperatura();
