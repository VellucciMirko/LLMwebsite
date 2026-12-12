/* Le basi: tokenizzatore e mappa degli embedding */

/* ========== ELEMENTI DELLA PAGINA ========== */
const testoToken = document.getElementById("testoInserito");
const uscitaToken = document.getElementById("testoSpezzato");
const numCaratteri = document.getElementById("numCaratteri");
const numParole = document.getElementById("numParole");
const numToken = document.getElementById("numToken");
const mappa = document.getElementById("mappaEmbedding");
const infoMappa = document.getElementById("infoMappa");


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

// Le coordinate dei punti sono pensate per una mappa larga 640 e alta 360.
// Le trasformo in percentuali, cosi' la mappa si allarga con il riquadro.
const LARGHEZZA_BASE = 640;
const ALTEZZA_BASE = 360;

function percentualeX(x) {
    return (x / LARGHEZZA_BASE * 100) + "%";
}

function percentualeY(y) {
    return (y / ALTEZZA_BASE * 100) + "%";
}

// Trova i 3 punti piu' vicini a quello scelto (restituisce i loro numeri)
function treVicini(scelto) {
    // le distanze si calcolano come si vedono sullo schermo
    let larghezza = mappa.clientWidth;
    let altezza = mappa.clientHeight;
    if (larghezza === 0) {
        larghezza = LARGHEZZA_BASE;
    }
    if (altezza === 0) {
        altezza = ALTEZZA_BASE;
    }

    const vicini = [];
    for (let n = 0; n < 3; n++) {
        let migliore = -1;
        let distanzaMigliore = 100000;
        for (let i = 0; i < punti.length; i++) {
            if (i === scelto || vicini.indexOf(i) >= 0) {
                continue;
            }
            const dx = (punti[i][1] - punti[scelto][1]) * larghezza / LARGHEZZA_BASE;
            const dy = (punti[i][2] - punti[scelto][2]) * altezza / ALTEZZA_BASE;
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
        linea.setAttribute("x1", percentualeX(punti[scelto][1]));
        linea.setAttribute("y1", percentualeY(punti[scelto][2]));
        linea.setAttribute("x2", percentualeX(punti[vicini[i]][1]));
        linea.setAttribute("y2", percentualeY(punti[vicini[i]][2]));
        linea.setAttribute("stroke", "var(--principale)");
        linea.setAttribute("stroke-width", "2");
        mappa.appendChild(linea);
    }

    // poi i punti con la loro scritta
    for (let i = 0; i < punti.length; i++) {
        const gruppo = document.createElementNS(SPAZIO_SVG, "g");

        const cerchio = document.createElementNS(SPAZIO_SVG, "circle");
        cerchio.setAttribute("cx", percentualeX(punti[i][1]));
        cerchio.setAttribute("cy", percentualeY(punti[i][2]));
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
        scritta.setAttribute("x", percentualeX(punti[i][1]));
        scritta.setAttribute("y", percentualeY(punti[i][2]));
        scritta.setAttribute("dy", "-14"); // la scritta sta 14px sopra il punto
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
