/* Funzioni usate da piu' pagine*/

// Sceglie una parola a caso, tenendo conto delle probabilita'.
// opzioni = [["gatto", 0.42], ["cielo", 0.28], ...]
function estrai(opzioni) {
    let casuale = Math.random();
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
// p e' un numero tra 0 e 1. Se cliccabile e' true la riga si puo' cliccare.
function creaRiga(nome, p, cliccabile) {
    let riga = document.createElement("div");
    if (cliccabile === true) {
        riga.className = "riga-barra cliccabile";
    } else {
        riga.className = "riga-barra";
    }

    let etichetta = document.createElement("div");
    etichetta.className = "nome";
    etichetta.textContent = nome;

    let barraSfondo = document.createElement("div");
    barraSfondo.className = "barra-sfondo";
    let riempimento = document.createElement("div");
    riempimento.className = "riempimento";
    let larghezza = (p * 100).toFixed(1); // 0.42 diventa il testo "42.0"
    riempimento.style.width = larghezza + "%";
    barraSfondo.appendChild(riempimento);

    let percentuale = document.createElement("div");
    percentuale.className = "percentuale";
    if (p < 0.1) {
        percentuale.textContent = (p * 100).toFixed(1) + "%";
    } else {
        percentuale.textContent = (p * 100).toFixed(0) + "%";
    }

    riga.appendChild(etichetta);
    riga.appendChild(barraSfondo);
    riga.appendChild(percentuale);
    return riga;
}