let cursoreTemperatura = document.getElementById("temperatura");
let valoreTemperatura = document.getElementById("valoreTemperatura");
let barreTemperatura = document.getElementById("barreTemperatura");
let bottoneEstrai = document.getElementById("pulsanteEstrai");
let uscitaEstrazione = document.getElementById("risultatoEstrazione");


/* 6. TEMPERATURA */
// [parola, punteggio]
let candidati = [["Parigi", 6.2], ["una", 3.4], ["Lione", 3.0], ["Roma", 2.4], ["la", 2.2]];

// Trasforma i punteggi in probabilita' (softmax) usando la temperatura scelta
function calcolaProbabilita(valoreScelto) {
    // Trova il punteggio più alto
    let massimo = candidati[0][1];
    for (let i = 1; i < candidati.length; i++) {
        if (candidati[i][1] > massimo) {
            massimo = candidati[i][1];
        }
    }

    let numeroE = 2.718; // numero di Nepero (e), circa 2.718
    let valori = [];
    let somma = 0;

    // Calcola l'esponenziale di ogni punteggio, dopo averlo corretto con il massimo e diviso per la temperatura.
    for (let i = 0; i < candidati.length; i++) {
        // e elevato a (punteggio - massimo) / temperatura
        let v = numeroE ** ((candidati[i][1] - massimo) / valoreScelto);
        valori.push(v);
        somma = somma + v;
    }

    // Divide ogni valore esponenziale per il totale, così ottiene la probabilità di ciascun token. 
    // La somma di tutte le probabilità è 1, cioè il 100%.
    let probabilita = [];
    for (let i = 0; i < valori.length; i++) {
        probabilita.push(valori[i] / somma);
    }
    return probabilita;
}

// Aggiorna la pagina quando cambia il cursore della temperatura: mostra il valore scelto e ridisegna le barre delle probabilità.
function mostraTemperatura() {
    let valoreScelto = parseFloat(cursoreTemperatura.value); // Il valore del cursore HTML è una stringa: parseFloat lo converte in numero.
    valoreTemperatura.textContent = valoreScelto.toFixed(1);

    let probabilita = calcolaProbabilita(valoreScelto);

    // Svuota le barre precedenti e ne crea una per ogni token candidato.
    barreTemperatura.textContent = "";
    for (let i = 0; i < candidati.length; i++) {
        barreTemperatura.appendChild(creaRiga(candidati[i][0], probabilita[i], false));
    }

    // Quando cambia la temperatura, cancella i campioni precedenti: sono stati generati con una distribuzione diversa.
    uscitaEstrazione.textContent = "";
}

// Estrae e mostra 20 token secondo la distribuzione di probabilità corrente
function estraiVenti() {
    let valoreScelto = parseFloat(cursoreTemperatura.value);
    let probabilita = calcolaProbabilita(valoreScelto);

    // coppie [parola, probabilita'] per la funzione estrai
    let opzioni = [];
    for (let i = 0; i < candidati.length; i++) {
        opzioni.push([candidati[i][0], probabilita[i]]);
    }

    // Rimuove i campioni precedenti prima di mostrarne 20 nuovi.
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
