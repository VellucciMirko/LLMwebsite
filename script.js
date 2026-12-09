(function(){
  /* ---------- utilità ---------- */
  function $(id){return document.getElementById(id)}
  function pick(items){ // items: [[valore, peso], ...]
    var r=Math.random(), acc=0;
    for(var i=0;i<items.length;i++){acc+=items[i][1]; if(r<=acc) return items[i][0]}
    return items[items.length-1][0];
  }
  function barRow(name,p,tag){
    var el=document.createElement(tag||"div"); el.className="brow";
    if(tag==="button") el.type="button";
    var n=document.createElement("span"); n.className="name"; n.textContent=name;
    var t=document.createElement("span"); t.className="track";
    var f=document.createElement("span"); f.className="fill"; f.style.width=(p*100).toFixed(1)+"%"; t.appendChild(f);
    var c=document.createElement("span"); c.className="pct"; c.textContent=(p*100).toFixed(p<0.1?1:0)+"%";
    el.appendChild(n); el.appendChild(t); el.appendChild(c);
    return el;
  }

  /* ---------- 1. modello giocattolo ---------- */
  var LM={
    "Il":[["gatto",.42],["cielo",.28],["mare",.20],["treno",.10]],
    "gatto":[["dorme",.36],["guarda",.24],["salta",.22],["miagola",.18]],
    "cielo":[["è",.6],["diventa",.4]],
    "mare":[["è",.55],["brilla",.45]],
    "treno":[["parte",.5],["arriva",.5]],
    "è":[["blu",.45],["calmo",.3],["grande",.25]],
    "diventa":[["scuro",.55],["rosa",.45]],
    "dorme":[["sul",.4],["tutto",.3],[".",.3]],
    "guarda":[["la",.5],["fuori",.5]],
    "salta":[["sul",.5],["via",.5]],
    "miagola":[[".",.6],["forte",.4]],
    "sul":[["divano",.6],["tetto",.4]],
    "la":[["luna",.5],["pioggia",.5]],
    "tutto":[["giorno",1]],
    "brilla":[[".",.5],["sotto",.5]],
    "sotto":[["il",1]],
    "il":[["sole",1]],
    "parte":[["subito",.5],[".",.5]],
    "arriva":[["tardi",.5],[".",.5]]
  };
  var seq=["Il"];
  function heroRender(){
    var s=$("heroSentence"); s.textContent="";
    seq.forEach(function(w){var c=document.createElement("span"); c.className="tok"; c.textContent=w; s.appendChild(c)});
    var bars=$("heroBars"); bars.textContent="";
    var last=seq[seq.length-1];
    var done=last===".";
    $("heroGen").disabled=done;
    if(done){var p=document.createElement("p"); p.className="hint"; p.textContent="Frase completata. Premi «Ricomincia» per un'altra estrazione."; bars.appendChild(p); return}
    var opts=LM[last]||[[".",1]];
    opts.forEach(function(o){
      var b=barRow(o[0],o[1],"button");
      b.setAttribute("aria-label","Scegli «"+o[0]+"», probabilità "+Math.round(o[1]*100)+"%");
      b.addEventListener("click",function(){seq.push(o[0]); heroRender()});
      bars.appendChild(b);
    });
  }
  $("heroGen").addEventListener("click",function(){
    var last=seq[seq.length-1]; if(last===".") return;
    seq.push(pick(LM[last]||[[".",1]])); heroRender();
  });
  $("heroReset").addEventListener("click",function(){seq=["Il"]; heroRender()});
  heroRender();

  /* ---------- 2. tokenizzatore didattico ---------- */
  function pieces(text){
    var out=[], re=/(\s*)([\p{L}]+|\p{N}+|[^\s\p{L}\p{N}])/gu, m;
    while((m=re.exec(text))){
      var sp=m[1]?" ":"", w=m[2];
      if(/^\p{L}+$/u.test(w) && w.length>6){
        var n=Math.ceil(w.length/4), size=Math.ceil(w.length/n);
        for(var i=0;i<w.length;i+=size) out.push((i===0?sp:"")+w.slice(i,i+size));
      } else out.push(sp+w);
    }
    return out;
  }
  function fakeId(s){var h=2166136261; for(var i=0;i<s.length;i++){h^=s.charCodeAt(i); h=Math.imul(h,16777619)} return (h>>>0)%49000+1000}
  function tokRender(){
    var text=$("tokIn").value, ps=pieces(text), out=$("tokOut"); out.textContent="";
    ps.forEach(function(p){
      var c=document.createElement("span"); c.className="tok";
      if(p.charAt(0)===" "){var d=document.createElement("span"); d.className="sp"; d.textContent="·"; c.appendChild(d); c.appendChild(document.createTextNode(p.slice(1)))}
      else c.textContent=p;
      c.title="ID d'esempio: "+fakeId(p);
      out.appendChild(c);
    });
    var ids=document.createElement("p"); ids.className="hint mono"; ids.style.marginTop=".6rem";
    ids.textContent="[ "+ps.slice(0,24).map(fakeId).join(", ")+(ps.length>24?", …":"")+" ]";
    out.appendChild(ids);
    $("sChars").textContent=text.length;
    $("sWords").textContent=(text.trim().match(/\S+/g)||[]).length;
    $("sToks").textContent=ps.length;
  }
  $("tokIn").addEventListener("input",tokRender); tokRender();

  /* ---------- 3. mappa embedding ---------- */
  var PTS=[
    ["gatto",110,80,0],["cane",150,112,0],["leone",88,128,0],["tigre",62,92,0],
    ["auto",470,66,1],["treno",530,100,1],["aereo",448,112,1],["bici",505,48,1],
    ["Roma",130,270,2],["Parigi",178,302,2],["Milano",96,306,2],["Tokyo",196,252,2],
    ["pane",440,262,3],["pasta",492,292,3],["riso",412,306,3],["pizza",524,248,3]
  ];
  var NS="http://www.w3.org/2000/svg", svg=$("embSvg");
  var COL=["var(--t1)","var(--t2)","var(--t3)","var(--t4)"];
  function embDraw(sel){
    svg.textContent="";
    var near=[];
    if(sel!==null){
      near=PTS.map(function(p,i){return {i:i,d:Math.hypot(p[1]-PTS[sel][1],p[2]-PTS[sel][2])}})
        .filter(function(o){return o.i!==sel}).sort(function(a,b){return a.d-b.d}).slice(0,3);
      near.forEach(function(o){
        var l=document.createElementNS(NS,"line");
        l.setAttribute("x1",PTS[sel][1]);l.setAttribute("y1",PTS[sel][2]);
        l.setAttribute("x2",PTS[o.i][1]);l.setAttribute("y2",PTS[o.i][2]);
        l.setAttribute("stroke","var(--accent)");l.setAttribute("stroke-width","2");
        svg.appendChild(l);
      });
    }
    PTS.forEach(function(p,i){
      var g=document.createElementNS(NS,"g");
      var c=document.createElementNS(NS,"circle");
      c.setAttribute("cx",p[1]);c.setAttribute("cy",p[2]);
      c.setAttribute("r",i===sel?11:8);c.setAttribute("fill",COL[p[3]]);
      c.setAttribute("class","pt");c.setAttribute("tabindex","0");c.setAttribute("role","button");
      c.setAttribute("aria-label",p[0]);
      c.addEventListener("click",function(){embSelect(i)});
      c.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();embSelect(i)}});
      var t=document.createElementNS(NS,"text");
      t.setAttribute("x",p[1]);t.setAttribute("y",p[2]-14);t.setAttribute("text-anchor","middle");
      t.textContent=p[0];
      g.appendChild(c);g.appendChild(t);svg.appendChild(g);
    });
    return near;
  }
  function embSelect(i){
    var near=embDraw(i);
    $("embInfo").textContent="Vicini a «"+PTS[i][0]+"»: "+near.map(function(o){return PTS[o.i][0]}).join(", ")+".";
  }
  embDraw(null);

  /* ---------- 4. attenzione ---------- */
  var W=["Il","gatto","non","ha","bevuto","il","latte","perché","era","troppo","caldo"];
  var AW={
    1:[.4,.6],
    4:[.05,.38,.2,.17,.2],
    6:[.03,.1,.05,.07,.3,.25,.2],
    8:[.02,.13,.02,.02,.07,.03,.46,.09,.16],
    10:[.01,.05,.01,.01,.04,.01,.38,.04,.17,.2,.08]
  };
  var NOTE={
    8:"«era» punta soprattutto su «latte»: è il latte a essere caldo, non il gatto. È il tipo di collegamento che l'attenzione rende possibile.",
    10:"«caldo» si lega a «latte» e a «era», che insieme dicono che cosa è caldo.",
    4:"«bevuto» guarda «gatto» (chi beve) e se stesso.",
    6:"«latte» si appoggia al verbo «bevuto» e all'articolo «il».",
    1:"Il secondo token vede solo «Il» e se stesso."
  };
  function weights(i){
    if(AW[i]) return AW[i];
    var w=[],s=0,j; for(j=0;j<=i;j++){var v=Math.exp(-(i-j)/1.5); w.push(v); s+=v}
    return w.map(function(v){return v/s});
  }
  var attnSel=8;
  function attnRender(){
    var box=$("attn"); box.textContent="";
    var w=weights(attnSel), mx=Math.max.apply(null,w);
    W.forEach(function(tok,j){
      var b=document.createElement("button"); b.type="button";
      var visible=j<=attnSel;
      if(j===attnSel) b.className="q"; else if(!visible) b.className="masked";
      b.appendChild(document.createTextNode(tok));
      var sm=document.createElement("small");
      if(visible){
        var pc=w[j]/mx*85;
        b.style.background="color-mix(in srgb, var(--accent) "+pc.toFixed(0)+"%, var(--surface))";
        b.style.color=pc>45?"var(--accent-ink)":"var(--fg)";
        sm.textContent=Math.round(w[j]*100)+"%";
      } else sm.textContent="nascosto";
      b.appendChild(sm);
      b.addEventListener("click",function(){attnSel=j; attnRender()});
      box.appendChild(b);
    });
    $("attnInfo").textContent=(NOTE[attnSel]||"Senza una relazione marcata, i pesi si concentrano sui token vicini.")+" I token a destra restano nascosti per la maschera causale.";
  }
  attnRender();

  /* ---------- 6. temperatura ---------- */
  var CAND=[["Parigi",6.2],["una",3.4],["Lione",3.0],["Roma",2.4],["la",2.2]];
  function softmax(T){
    var m=Math.max.apply(null,CAND.map(function(c){return c[1]}));
    var ex=CAND.map(function(c){return Math.exp((c[1]-m)/T)});
    var s=ex.reduce(function(a,b){return a+b},0);
    return ex.map(function(v){return v/s});
  }
  function tempRender(){
    var T=parseFloat($("temp").value); $("tempVal").textContent=T.toFixed(1);
    var p=softmax(T), box=$("tempBars"); box.textContent="";
    CAND.forEach(function(c,i){box.appendChild(barRow(c[0],p[i]))});
    $("drawOut").textContent="";
  }
  $("temp").addEventListener("input",tempRender);
  $("draw").addEventListener("click",function(){
    var T=parseFloat($("temp").value), p=softmax(T), out=$("drawOut"); out.textContent="";
    for(var k=0;k<20;k++){
      var items=CAND.map(function(c,i){return [c[0],p[i]]});
      var c=document.createElement("span"); c.className="tok"; c.textContent=pick(items); out.appendChild(c);
    }
  });
  tempRender();

  /* ---------- glossario ---------- */
  var G=[
    ["Agente","Sistema in cui il modello decide i passi, usa strumenti e legge i risultati finché il compito è finito."],
    ["Allucinazione","Affermazione plausibile ma falsa prodotta dal modello."],
    ["Attenzione","Meccanismo con cui ogni token pesa gli altri per costruire la propria rappresentazione."],
    ["Benchmark","Insieme di test standard usato per confrontare modelli."],
    ["Data limite (cutoff)","Data oltre la quale il modello non ha dati di addestramento."],
    ["Distillazione","Addestrare un modello piccolo a imitare uno più grande."],
    ["Embedding","Vettore di numeri che rappresenta un token o un testo."],
    ["Fine-tuning","Ulteriore addestramento su dati mirati per adattare il comportamento del modello."],
    ["Finestra di contesto","Quantità massima di token che il modello può considerare in una singola richiesta."],
    ["Inferenza","Uso del modello già addestrato per generare una risposta."],
    ["KV cache","Memoria dei calcoli già fatti sui token precedenti, per accelerare la generazione."],
    ["Logit","Punteggio grezzo assegnato a ogni token prima di diventare probabilità."],
    ["Mixture of Experts","Architettura con molti esperti, di cui solo alcuni attivi per ogni token."],
    ["Parametro (peso)","Numero interno del modello regolato durante l'addestramento."],
    ["Pre-addestramento","Fase iniziale in cui il modello impara a prevedere il token successivo su grandi quantità di testo."],
    ["Prompt","Il testo di istruzioni e contesto inviato al modello."],
    ["Prompt injection","Istruzioni malevole nascoste in contenuti esterni che il modello può eseguire per errore."],
    ["Quantizzazione","Riduzione della precisione dei parametri per usare meno memoria."],
    ["RAG","Recupero di documenti pertinenti da inserire nel contesto prima della risposta."],
    ["RLHF","Apprendimento per rinforzo a partire da preferenze umane sulle risposte."],
    ["System prompt","Istruzioni di base fornite dall'applicazione, che orientano comportamento e tono del modello."],
    ["Temperatura","Parametro che regola quanto è casuale la scelta del token successivo."],
    ["Token","Frammento di testo, unità di base con cui il modello legge e scrive."],
    ["Top-p / Top-k","Filtri che limitano la scelta ai token più probabili."],
    ["Transformer","Architettura di rete neurale basata sull'attenzione, alla base di quasi tutti gli LLM."]
  ];
  function glossRender(q){
    var box=$("gloss"); box.textContent=""; q=(q||"").trim().toLowerCase(); var n=0;
    G.forEach(function(g){
      if(q && (g[0]+" "+g[1]).toLowerCase().indexOf(q)<0) return;
      n++;
      var d=document.createElement("div"), t=document.createElement("dt"), x=document.createElement("dd");
      t.textContent=g[0]; x.textContent=g[1]; d.appendChild(t); d.appendChild(x); box.appendChild(d);
    });
    $("gnone").hidden=n>0;
  }
  $("gq").addEventListener("input",function(e){glossRender(e.target.value)});
  glossRender("");
})();
