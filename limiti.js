/* Limiti e riferimenti: glossario */

/* ========== ELEMENTI DELLA PAGINA ========== */
const cercaGlossario = document.getElementById("cercaTermine");
const scatolaGlossario = document.getElementById("elencoGlossario");
const nessunTermine = document.getElementById("nessunTermine");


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
    ["MCP (Model Context Protocol)", "Standard aperto che collega le applicazioni con un modello a strumenti e fonti di dati tramite server MCP."],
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
