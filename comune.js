/* Funzioni usate da piu' pagine: vanno caricate prima dello script della pagina */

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
