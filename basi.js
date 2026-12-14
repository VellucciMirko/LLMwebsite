let testoToken = document.getElementById("testoInserito");
let uscitaToken = document.getElementById("testoSpezzato");
let numCaratteri = document.getElementById("numCaratteri");
let numParole = document.getElementById("numParole");
let numToken = document.getElementById("numToken");

/* TOKENIZZATORE */
function eSpazio(c) {
    if (c === " " || c === "\n" || c === "\t") {
        return true;
    } else {
        return false;
    }
}

function eLettera(c) {
    let lettere = "abcdefghijklmnopqrstuvwxyzàáèéìíòóùú";
    if (lettere.indexOf(c.toLowerCase()) >= 0) {
        return true;
    } else {
        return false;
    }
}

function eCifra(c) {
    if ("0123456789".indexOf(c) >= 0) {
        return true;
    } else {
        return false;
    }
}

// Divide il testo in pezzi:
// parole, numeri e simboli; le parole lunghe vengono tagliate in parti
function spezza(testo) {
    let pezzi = [];
    let spazio = ""; // diventa " " se prima del pezzo c'era uno spazio
    let i = 0;

    while (i < testo.length) {
        let c = testo[i];

        if (eSpazio(c)) {
            spazio = " ";
            i++;
        } else if (eLettera(c)) {
            // costruisco la parola aggiungendo le lettere di fila, una alla volta
            let parola = "";
            while (i < testo.length && eLettera(testo[i])) {
                parola += testo[i];
                i++;
            }

            if (parola.length > 6) {
                // parola lunga: la taglio in pezzi da 4 lettere (l'ultimo prende quelle che restano)
                let parte = spazio; // il primo pezzo porta con se' lo spazio, se c'era
                for (let posizione = 0; posizione < parola.length; posizione++) {
                    parte += parola[posizione];
                    // il pezzo e' completo ogni 4 lettere, oppure quando la parola e' finita
                    if ((posizione + 1) % 4 === 0 || posizione === parola.length - 1) {
                        pezzi.push(parte);
                        parte = "";
                    }
                }
            } else {
                pezzi.push(spazio + parola);
            }
            spazio = "";
        } else if (eCifra(c)) {
            // costruisco il numero aggiungendo le cifre di fila, una alla volta
            let numero = "";
            while (i < testo.length && eCifra(testo[i])) {
                numero += testo[i];
                i++;
            }
            pezzi.push(spazio + numero);
            spazio = "";
        } else {
            // un simbolo (punto, virgola, virgolette...) e' un pezzo da solo
            pezzi.push(spazio + c);
            spazio = "";
            i++;
        }
    }
    return pezzi;
}

// Il "vocabolario": l'elenco dei pezzi gia' incontrati.
// L'ID di un pezzo e' il suo posto nell'elenco (si parte da 1000).
let vocabolario = [];

function idFinto(pezzo) {
    let posto = vocabolario.indexOf(pezzo);
    if (posto === -1) {
        // pezzo nuovo: lo aggiungo in fondo all'elenco
        vocabolario.push(pezzo);
        posto = vocabolario.length - 1;
    }
    return 1000 + posto;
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
    let testo = testoToken.value;
    let pezzi = spezza(testo);
    uscitaToken.textContent = "";

    for (let i = 0; i < pezzi.length; i++) {
        let pezzo = pezzi[i];
        let token = document.createElement("code");
        token.className = "token";

        if (pezzo.charAt(0) === " ") {
            // il testo del token, senza lo spazio iniziale
            let resto = "";
            for (let posizione = 1; posizione < pezzo.length; posizione++) {
                resto += pezzo[posizione];
            }
            let parteTesto = document.createElement("code");
            parteTesto.textContent = resto;

            // lo spazio iniziale si vede come un puntino chiaro, prima del testo
            let puntino = document.createElement("code");
            puntino.className = "spazio";
            puntino.textContent = "·";

            token.appendChild(puntino);
            token.appendChild(parteTesto);
        } else {
            token.textContent = pezzo;
        }
        uscitaToken.appendChild(token);
    }

    // elenco degli ID (al massimo 24)
    let elencoId = "[ ";
    for (let i = 0; i < pezzi.length && i < 24; i++) {
        if (i > 0) {
            elencoId += ", ";
        }
        elencoId += idFinto(pezzi[i]);
    }
    if (pezzi.length > 24) {
        elencoId += ", …";
    }
    elencoId += " ]";

    let paragrafoId = document.createElement("p");
    paragrafoId.className = "nota monospazio";
    paragrafoId.textContent = elencoId;
    uscitaToken.appendChild(paragrafoId);

    numCaratteri.textContent = testo.length;
    numParole.textContent = contaParole(testo);
    numToken.textContent = pezzi.length;
}

testoToken.addEventListener("input", mostraToken);
mostraToken();
