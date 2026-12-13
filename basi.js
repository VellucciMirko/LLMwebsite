let testoToken = document.getElementById("testoInserito");
let uscitaToken = document.getElementById("testoSpezzato");
let numCaratteri = document.getElementById("numCaratteri");
let numParole = document.getElementById("numParole");
let numToken = document.getElementById("numToken");

/* TOKENIZZATORE */
function eSpazio(c) {
    return c === " " || c === "\n" || c === "\t";
}

function eLettera(c) {
    let lettere = "abcdefghijklmnopqrstuvwxyzàáèéìíòóùú";
    return lettere.indexOf(c.toLowerCase()) >= 0;
}

function eCifra(c) {
    return "0123456789".indexOf(c) >= 0;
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
            // prendo tutte le lettere di fila
            let fine = i;
            while (fine < testo.length && eLettera(testo[fine])) {
                fine++;
            }
            let parola = testo.slice(i, fine);

            if (parola.length > 6) {
                // parola lunga: la taglio in parti di circa 4 lettere
                let quante = Math.ceil(parola.length / 4);
                let dimensione = Math.ceil(parola.length / quante);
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
    let testo = testoToken.value;
    let pezzi = spezza(testo);
    uscitaToken.textContent = "";

    for (let i = 0; i < pezzi.length; i++) {
        let pezzo = pezzi[i];
        let token = document.createElement("code");
        token.className = "token";

        if (pezzo.charAt(0) === " ") {
            // lo spazio iniziale si vede come un puntino chiaro
            let puntino = document.createElement("code");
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