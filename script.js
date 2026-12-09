/* ========== ELEMENTI DELLA PAGINA ========== */
const fraseInizio = document.getElementById("fraseIniziale");
const barreInizio = document.getElementById("barreIniziali");
const bottoneGenera = document.getElementById("pulsanteGenera");
const bottoneRicomincia = document.getElementById("pulsanteRicomincia");

const testoToken = document.getElementById("testoInserito");
const uscitaToken = document.getElementById("testoSpezzato");
const numCaratteri = document.getElementById("numCaratteri");
const numParole = document.getElementById("numParole");
const numToken = document.getElementById("numToken");

const mappa = document.getElementById("mappaEmbedding");
const infoMappa = document.getElementById("infoMappa");

const scatolaAttenzione = document.getElementById("fraseAttenzione");
const infoAttenzione = document.getElementById("infoAttenzione");

const cursoreTemperatura = document.getElementById("temperatura");
const valoreTemperatura = document.getElementById("valoreTemperatura");
const barreTemperatura = document.getElementById("barreTemperatura");
const bottoneEstrai = document.getElementById("pulsanteEstrai");
const uscitaEstrazione = document.getElementById("risultatoEstrazione");

const cercaGlossario = document.getElementById("cercaTermine");
const scatolaGlossario = document.getElementById("elencoGlossario");
const nessunTermine = document.getElementById("nessunTermine");


/* ========== FUNZIONI UTILI ========== */

// Sceglie una parola a caso, tenendo conto delle probabilita'.
// opzioni = [["gatto", 0.42], ["cielo", 0.28], ...]
function estrai(opzioni) {
    const casuale = Math.random();
    let somma = 0;
    for (let i = 0; i < opzioni.length; i++) {
        somma = somma + opzioni[i][1];
        if (casuale <= somma) {
            return opzioni[i][0];
        }
    }
    return opzioni[opzioni.length - 1][0];
}

// Crea una riga con nome, barra e percentuale.
// p e' un numero tra 0 e 1. Se cliccabile e' true la riga e' un bottone.
function creaRiga(nome, p, cliccabile) {
    let riga;
    if (cliccabile === true) {
        riga = document.createElement("button");
        riga.type = "button";
    } else {
        riga = document.createElement("div");
    }
    riga.className = "riga-barra";

    const etichetta = document.createElement("span");
    etichetta.className = "nome";
    etichetta.textContent = nome;

    const traccia = document.createElement("span");
    traccia.className = "traccia";
    const riempimento = document.createElement("span");
    riempimento.className = "riempimento";
    riempimento.style.width = (p * 100).toFixed(1) + "%";
    traccia.appendChild(riempimento);

    const percentuale = document.createElement("span");
    percentuale.className = "percentuale";
    if (p < 0.1) {
        percentuale.textContent = (p * 100).toFixed(1) + "%";
    } else {
        percentuale.textContent = (p * 100).toFixed(0) + "%";
    }

    riga.appendChild(etichetta);
    riga.appendChild(traccia);
    riga.appendChild(percentuale);
    return riga;
}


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


/* ========== 2. TOKENIZZATORE DIDATTICO ========== */

function eSpazio(c) {
    return c === " " || c === "\n" || c === "\t";
}

function eLettera(c) {
    const lettere = "abcdefghijklmnopqrstuvwxyzàáèéìíòóùú";
    return lettere.indexOf(c.toLowerCase()) >= 0;
}

function eCifra(c) {
    return "0123456789".indexOf(c) >= 0;
}

// Divide il testo in pezzi:
// parole, numeri e simboli; le parole lunghe vengono tagliate in parti
function spezza(testo) {
    const pezzi = [];
    let spazio = ""; // diventa " " se prima del pezzo c'era uno spazio
    let i = 0;

    while (i < testo.length) {
        const c = testo[i];

        if (eSpazio(c)) {
            spazio = " ";
            i++;
        } else if (eLettera(c)) {
            // prendo tutte le lettere di fila
            let fine = i;
            while (fine < testo.length && eLettera(testo[fine])) {
                fine++;
            }
            const parola = testo.slice(i, fine);

            if (parola.length > 6) {
                // parola lunga: la taglio in parti di circa 4 lettere
                const quante = Math.ceil(parola.length / 4);
                const dimensione = Math.ceil(parola.length / quante);
                for (let k = 0; k < parola.length; k += dimensione) {
                    let parte = parola.slice(k, k + dimensione);
                    if (k === 0) {
                        parte = spazio + parte;
                    }
                    pezzi.push(parte);
                }
            } else {
                pezzi.push(spazio + parola);
            }
            spazio = "";
            i = fine;
        } else if (eCifra(c)) {
            // prendo tutte le cifre di fila
            let fine = i;
            while (fine < testo.length && eCifra(testo[fine])) {
                fine++;
            }
            pezzi.push(spazio + testo.slice(i, fine));
            spazio = "";
            i = fine;
        } else {
            // un simbolo (punto, virgola, virgolette...) e' un pezzo da solo
            pezzi.push(spazio + c);
            spazio = "";
            i++;
        }
    }
    return pezzi;
}

// Numero inventato (sempre uguale per lo stesso pezzo), tra 1000 e 49999
function idFinto(pezzo) {
    let numero = 0;
    for (let i = 0; i < pezzo.length; i++) {
        numero = (numero * 31 + pezzo.charCodeAt(i)) % 49000;
    }
    return numero + 1000;
}

function contaParole(testo) {
    let parole = 0;
    let dentroParola = false;
    for (let i = 0; i < testo.length; i++) {
        if (eSpazio(testo[i])) {
            dentroParola = false;
        } else if (dentroParola === false) {
            dentroParola = true;
            parole++;
        }
    }
    return parole;
}

function mostraToken() {
    const testo = testoToken.value;
    const pezzi = spezza(testo);
    uscitaToken.textContent = "";

    for (let i = 0; i < pezzi.length; i++) {
        const pezzo = pezzi[i];
        const token = document.createElement("span");
        token.className = "token";

        if (pezzo.charAt(0) === " ") {
            // lo spazio iniziale si vede come un puntino chiaro
            const puntino = document.createElement("span");
            puntino.className = "spazio";
            puntino.textContent = "·";
            token.appendChild(puntino);
            token.appendChild(document.createTextNode(pezzo.slice(1)));
        } else {
            token.textContent = pezzo;
        }
        token.title = "ID d'esempio: " + idFinto(pezzo);
        uscitaToken.appendChild(token);
    }

    // elenco degli ID (al massimo 24)
    let elencoId = "[ ";
    for (let i = 0; i < pezzi.length && i < 24; i++) {
        if (i > 0) {
            elencoId = elencoId + ", ";
        }
        elencoId = elencoId + idFinto(pezzi[i]);
    }
    if (pezzi.length > 24) {
        elencoId = elencoId + ", …";
    }
    elencoId = elencoId + " ]";

    const paragrafoId = document.createElement("p");
    paragrafoId.className = "nota monospazio";
    paragrafoId.textContent = elencoId;
    uscitaToken.appendChild(paragrafoId);

    numCaratteri.textContent = testo.length;
    numParole.textContent = contaParole(testo);
    numToken.textContent = pezzi.length;
}

testoToken.addEventListener("input", mostraToken);
mostraToken();


/* ========== 3. MAPPA DEGLI EMBEDDING ========== */

// [parola, x, y, gruppo]
const punti = [
    ["gatto", 110, 80, 0], ["cane", 150, 112, 0], ["leone", 88, 128, 0], ["tigre", 62, 92, 0],
    ["auto", 470, 66, 1], ["treno", 530, 100, 1], ["aereo", 448, 112, 1], ["bici", 505, 48, 1],
    ["Roma", 130, 270, 2], ["Parigi", 178, 302, 2], ["Milano", 96, 306, 2], ["Tokyo", 196, 252, 2],
    ["pane", 440, 262, 3], ["pasta", 492, 292, 3], ["riso", 412, 306, 3], ["pizza", 524, 248, 3]
];

const coloriGruppi = ["var(--colore1)", "var(--colore2)", "var(--colore3)", "var(--colore4)"];
const SPAZIO_SVG = "http://www.w3.org/2000/svg";

// Trova i 3 punti piu' vicini a quello scelto (restituisce i loro numeri)
function treVicini(scelto) {
    const vicini = [];
    for (let n = 0; n < 3; n++) {
        let migliore = -1;
        let distanzaMigliore = 100000;
        for (let i = 0; i < punti.length; i++) {
            if (i === scelto || vicini.indexOf(i) >= 0) {
                continue;
            }
            const dx = punti[i][1] - punti[scelto][1];
            const dy = punti[i][2] - punti[scelto][2];
            const distanza = Math.sqrt(dx * dx + dy * dy);
            if (distanza < distanzaMigliore) {
                distanzaMigliore = distanza;
                migliore = i;
            }
        }
        vicini.push(migliore);
    }
    return vicini;
}

// scelto = numero del punto selezionato, oppure -1 se non c'e' nessuno
function disegnaMappa(scelto, vicini) {
    mappa.textContent = "";

    // prima le linee verso i vicini
    for (let i = 0; i < vicini.length; i++) {
        const linea = document.createElementNS(SPAZIO_SVG, "line");
        linea.setAttribute("x1", punti[scelto][1]);
        linea.setAttribute("y1", punti[scelto][2]);
        linea.setAttribute("x2", punti[vicini[i]][1]);
        linea.setAttribute("y2", punti[vicini[i]][2]);
        linea.setAttribute("stroke", "var(--principale)");
        linea.setAttribute("stroke-width", "2");
        mappa.appendChild(linea);
    }

    // poi i punti con la loro scritta
    for (let i = 0; i < punti.length; i++) {
        const gruppo = document.createElementNS(SPAZIO_SVG, "g");

        const cerchio = document.createElementNS(SPAZIO_SVG, "circle");
        cerchio.setAttribute("cx", punti[i][1]);
        cerchio.setAttribute("cy", punti[i][2]);
        if (i === scelto) {
            cerchio.setAttribute("r", "11");
        } else {
            cerchio.setAttribute("r", "8");
        }
        cerchio.setAttribute("fill", coloriGruppi[punti[i][3]]);
        cerchio.setAttribute("class", "punto");
        cerchio.addEventListener("click", function () {
            scegliPunto(i);
        });

        const scritta = document.createElementNS(SPAZIO_SVG, "text");
        scritta.setAttribute("x", punti[i][1]);
        scritta.setAttribute("y", punti[i][2] - 14);
        scritta.setAttribute("text-anchor", "middle");
        scritta.textContent = punti[i][0];

        gruppo.appendChild(cerchio);
        gruppo.appendChild(scritta);
        mappa.appendChild(gruppo);
    }
}

function scegliPunto(i) {
    const vicini = treVicini(i);
    disegnaMappa(i, vicini);

    let testo = "Vicini a «" + punti[i][0] + "»: ";
    for (let k = 0; k < vicini.length; k++) {
        if (k > 0) {
            testo = testo + ", ";
        }
        testo = testo + punti[vicini[k]][0];
    }
    infoMappa.textContent = testo + ".";
}

disegnaMappa(-1, []);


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


/* ========== GLOSSARIO ========== */

const glossario = [
    ["Agente", "Sistema in cui il modello decide i passi, usa strumenti e legge i risultati finché il compito è finito."],
    ["Allucinazione", "Affermazione plausibile ma falsa prodotta dal modello."],
    ["Attenzione", "Meccanismo con cui ogni token pesa gli altri per costruire la propria rappresentazione."],
    ["Benchmark", "Insieme di test standard usato per confrontare modelli."],
    ["Data limite (cutoff)", "Data oltre la quale il modello non ha dati di addestramento."],
    ["Distillazione", "Addestrare un modello piccolo a imitare uno più grande."],
    ["Embedding", "Vettore di numeri che rappresenta un token o un testo."],
    ["Fine-tuning", "Ulteriore addestramento su dati mirati per adattare il comportamento del modello."],
    ["Finestra di contesto", "Quantità massima di token che il modello può considerare in una singola richiesta."],
    ["Inferenza", "Uso del modello già addestrato per generare una risposta."],
    ["KV cache", "Memoria dei calcoli già fatti sui token precedenti, per accelerare la generazione."],
    ["Logit", "Punteggio grezzo assegnato a ogni token prima di diventare probabilità."],
    ["Mixture of Experts", "Architettura con molti esperti, di cui solo alcuni attivi per ogni token."],
    ["Parametro (peso)", "Numero interno del modello regolato durante l'addestramento."],
    ["Pre-addestramento", "Fase iniziale in cui il modello impara a prevedere il token successivo su grandi quantità di testo."],
    ["Prompt", "Il testo di istruzioni e contesto inviato al modello."],
    ["Prompt injection", "Istruzioni malevole nascoste in contenuti esterni che il modello può eseguire per errore."],
    ["Quantizzazione", "Riduzione della precisione dei parametri per usare meno memoria."],
    ["RAG", "Recupero di documenti pertinenti da inserire nel contesto prima della risposta."],
    ["RLHF", "Apprendimento per rinforzo a partire da preferenze umane sulle risposte."],
    ["System prompt", "Istruzioni di base fornite dall'applicazione, che orientano comportamento e tono del modello."],
    ["Temperatura", "Parametro che regola quanto è casuale la scelta del token successivo."],
    ["Token", "Frammento di testo, unità di base con cui il modello legge e scrive."],
    ["Top-p / Top-k", "Filtri che limitano la scelta ai token più probabili."],
    ["Transformer", "Architettura di rete neurale basata sull'attenzione, alla base di quasi tutti gli LLM."]
];

function mostraGlossario() {
    const ricerca = cercaGlossario.value.trim().toLowerCase();
    scatolaGlossario.textContent = "";
    let trovati = 0;

    for (let i = 0; i < glossario.length; i++) {
        const termine = glossario[i][0];
        const spiegazione = glossario[i][1];

        // se c'e' una ricerca e non compare ne' nel termine ne' nella spiegazione, salto
        if (ricerca !== "" && (termine + " " + spiegazione).toLowerCase().indexOf(ricerca) < 0) {
            continue;
        }
        trovati++;

        const riquadro = document.createElement("div");
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = termine;
        dd.textContent = spiegazione;
        riquadro.appendChild(dt);
        riquadro.appendChild(dd);
        scatolaGlossario.appendChild(riquadro);
    }

    // il messaggio "Nessun termine trovato" si vede solo se non c'e' nessun risultato
    nessunTermine.hidden = trovati > 0;
}

cercaGlossario.addEventListener("input", mostraGlossario);
mostraGlossario();