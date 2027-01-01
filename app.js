const VIDE={style:{titre:"La Conciergerie",nom:"Hélène",nomComplet:"",slogan:"",tel:"",mail:"",site:"",reseau:"",couleur:"#415e4c",apropos:"",cover:"",portrait:""},partenaires:[],news:{mois:"",mot:"",pid:"",accroche:"",conseil:"",video:"",carnet:"oui"}};
const EXEMPLES=[{id:"x1",nom:"Camille Martin (exemple)",metier:"Plombier",tel:"06 00 00 00 01",mail:"",site:"",video:"",photo:""},{id:"x2",nom:"Julie Durand (exemple)",metier:"Décoratrice",tel:"06 00 00 00 04",mail:"",site:"",video:"",photo:""}];
let D=null,vue="carnet",edit=null,db;
const $=id=>document.getElementById(id),esc=s=>String(s||"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const lien=u=>{u=String(u||"").trim();if(!u)return"";if(!/^https?:\/\//i.test(u))u="https://"+u;return esc(u)};
const img=(s,c)=>/^data:image\//.test(s||"")?'<img class="'+(c||"")+'" src="'+esc(s)+'">':"";
function ouvrir(){return new Promise((ok,ko)=>{const r=indexedDB.open("conciergerie",1);r.onupgradeneeded=()=>r.result.createObjectStore("d");r.onsuccess=()=>{db=r.result;const g=db.transaction("d").objectStore("d").get("tout");g.onsuccess=()=>ok(g.result);g.onerror=ko};r.onerror=ko})}
function sauver(){const t=db.transaction("d","readwrite");t.objectStore("d").put(D,"tout");t.onerror=t.onabort=()=>alert("Enregistrement impossible : mémoire du téléphone pleine ?")}
function reduire(f){return new Promise((ok,ko)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const k=Math.min(1,1200/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=i.width*k;c.height=i.height*k;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL("image/jpeg",.85))};i.onerror=ko;i.src=u})}
async function ia(consigne){
  let k=localStorage.getItem("cc_cle")||"";
  if(!k){k=(prompt("Colle ta clé API Anthropic (elle reste sur cet appareil) :")||"").trim();if(!k)throw 0;localStorage.setItem("cc_cle",k)}
  const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":k,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:"claude-haiku-5-5",thinking:{type:"disabled"},max_tokens:1000,messages:[{role:"user",content:consigne}]})});
  if(!r.ok){if(r.status===401)localStorage.removeItem("cc_cle");throw 0}
  const t=(await r.json()).content[0].text;return JSON.parse(t.match(/\{[\s\S]*\}/)[0])}
function dicter(id){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return alert("Utilise le micro de ton clavier.");const r=new R();r.lang="fr-FR";r.onresult=e=>{const z=$(id);z.value=(z.value+" "+e.results[0][0].transcript).trim();z.dispatchEvent(new Event("change",{bubbles:true}))};r.onerror=()=>alert("Le micro n'a pas fonctionné. Autorise-le, ou utilise le micro du clavier.");r.start()}
const champ=(id,l,v,long)=>'<label>'+l+'</label>'+(long?'<textarea id="'+id+'">'+esc(v)+'</textarea>':'<input id="'+id+'" value="'+esc(v)+'">');
const photo=(id,l,v)=>'<label>'+l+'</label>'+img(v,"mini")+'<input type="file" accept="image/*" data-photo="'+id+'">'+(v?'<button class="o" data-a="oter" data-v="'+id+'">Supprimer cette image</button>':"");
const bouton=(a,t,o,v)=>'<button class="'+(o?"o":"")+'" data-a="'+a+'" data-v="'+(v||"")+'">'+t+'</button>';
/* textes d'avant chaque rédaction IA, pour pouvoir y revenir */
const AVANT={mot:[],accroche:[],conseil:[]};
const remplacer=(k,v)=>{if(D.news[k]&&D.news[k]!==v)AVANT[k].push(D.news[k]);D.news[k]=v};
const retour=id=>AVANT[id.slice(2)].length?bouton("revenir","↩️ Revenir au texte d'avant",1,id):"";
/* dictée et IA côte à côte sous un champ */
const deux=id=>'<div style="display:flex;gap:8px">'+bouton("micro","🎤 Dicter",1,id)+bouton("rediger1","✨ Avec l\'IA",0,id)+"</div>"+retour(id);
/* pages */
const page=(c,ph)=>'<div class="pg" style="--v:'+esc(D.style.couleur)+'">'+(img(ph,"ph"))+c+'</div>';
const video=u=>u?'<a class="play" href="'+lien(u)+'">▶ Voir la vidéo</a>':"";
const couverture=sous=>{const s=D.style;return page('<div class="in side"><h3>'+esc(s.titre)+'</h3><h4>by '+esc(s.nom)+'</h4>\n\n'+esc([sous,s.slogan].filter(Boolean).join("\n"))+'</div>',s.cover)};
const fin=()=>{const s=D.style;return page('<div class="in c"><h3>'+esc(s.nomComplet||s.nom)+'</h3>'+[s.tel&&"📞 "+esc(s.tel),s.mail&&"✉️ "+esc(s.mail),s.site&&'🌐 <a href="'+lien(s.site)+'">'+esc(s.site)+'</a>',s.reseau&&'<a href="'+lien(s.reseau)+'">'+esc(s.reseau)+'</a>'].filter(Boolean).join("\n")+'</div>')};
const fiche=p=>'<div class="p">'+img(p.photo)+(p.precision?'<div>'+esc(p.precision)+'</div>':"")+'<div><b>'+esc(p.nom)+'</b></div><div>'+esc(p.tel)+'</div><div>'+esc(p.mail)+'</div>'+(p.site?'<div><a href="'+lien(p.site)+'">'+esc(p.site)+'</a></div>':"")+video(p.video)+'</div>';
const metiers=()=>[...new Set(D.partenaires.map(p=>p.metier||"Autres"))];
function interieur(debut){
  const m=metiers(),corps=[];
  m.forEach(x=>{const l=D.partenaires.filter(p=>(p.metier||"Autres")===x);for(let i=0;i<l.length;i+=2)corps.push({m:x,h:page('<div class="in c"><h3>'+esc(x)+'</h3><div class="row">'+l.slice(i,i+2).map(fiche).join("")+'</div></div>')})});
  const avant=D.style.apropos?1:0,parS=18,nS=Math.max(1,Math.ceil(m.length/parS)),som=[];
  for(let i=0;i<nS;i++)som.push(page('<div class="in"><h3>Sommaire</h3><div style="columns:3;white-space:normal">'+m.slice(i*parS,(i+1)*parS).map(x=>'<div><b>'+(debut+nS+avant+corps.findIndex(c=>c.m===x))+'</b> &nbsp;'+esc(x)+'</div>').join("")+'</div></div>'));
  return[...som,...(avant?[page('<div class="in side"><h3 style="margin-bottom:1cqw">À propos</h3><div style="font-size:'+(D.style.apropos.length>700?1.45:2)+'cqw;line-height:1.4">'+esc(D.style.apropos)+'</div></div>',D.style.portrait)]:[]),...corps.map(c=>c.h)]}
const pagesCarnet=()=>[couverture("Mon carnet d'adresses"),...interieur(2),fin()];
const deNom=n=>/^[aeiouyhàâéèêëîïôöûü]/i.test(n)?"d’"+n:"de "+n;
function pagesNews(){
  const n=D.news,p=D.partenaires.find(x=>x.id===n.pid),l=[couverture("NEWSLETTER · "+n.mois)];
  if(n.mot)l.push(page('<div class="in side"><h3>Le mot '+esc(deNom(D.style.nom))+'</h3>'+esc(n.mot)+'</div>',D.style.portrait));
  if(p)l.push(page('<div class="in c"><h3>Partenaire à l’honneur</h3><div class="row"><div class="p">'+img(p.photo)+'</div><div class="p"><b>'+esc(p.nom)+'</b>\n<div>'+esc(p.metier)+'</div><div>'+esc(n.accroche)+'</div><div>'+esc(p.tel)+'</div><div>'+esc(p.mail)+'</div>'+video(p.video)+'</div></div></div>'));
  if(n.conseil||n.video)l.push(page('<div class="in c"><h3>Le conseil du mois</h3><div style="font-size:3cqw">'+esc(n.conseil)+'</div>'+video(n.video)+'</div>'));
  if(n.carnet!=="non")l.push(...interieur(l.length+1));l.push(fin());return l}
/* écrans */
const E=encodeURIComponent;
const SITES=[["TopFind",(q,v)=>"https://topfind.netlify.app/?metier="+E(q)+(v?"&ville="+E(v):"")],
  ["Pages Jaunes",(q,v)=>"https://www.pagesjaunes.fr/annuaire/chercherlespros?quoiqui="+E(q)+(v?"&ou="+E(v):"")],
  ["Google Maps",(q,v)=>"https://www.google.com/maps/search/?api=1&query="+E((q+" "+v).trim())],
  ["Annuaire des Entreprises",(q,v)=>"https://annuaire-entreprises.data.gouv.fr/rechercher?terme="+E((q+" "+v).trim())]];
const METIERS=["Plombier","Électricien","Peintre","Maçon","Menuisier","Couvreur","Serrurier","Jardinier","Déménageur","Ménage","Notaire","Courtier en prêt","Diagnostiqueur","Décorateur","Architecte","Géomètre","Cuisiniste","Pisciniste","Traiteur","Photographe","Bien-être","Médecin"];
const SPECIALITES={"Bien-être":["Sophrologue","Naturopathe","Hypnothérapeute","Massage bien-être","Réflexologue","Ostéopathe","Psychologue","Institut de beauté"],
  "Médecin":["Médecin généraliste","Dentiste","Kinésithérapeute","Ophtalmologue","Dermatologue","Pédiatre","Gynécologue","Cardiologue"],
  "Plombier":["Chauffagiste","Dépannage urgent","Salle de bain"],"Électricien":["Dépannage urgent","Borne de recharge","Mise aux normes","Climatisation"],
  "Peintre":["Intérieur","Façade"],"Maçon":["Extension","Rénovation","Terrasse"],"Jardinier":["Élagage","Entretien","Paysagiste"],
  "Ménage":["Repassage","Fin de chantier","Location saisonnière"],"Diagnostiqueur":["DPE","Amiante"],"Menuisier":["Cuisine","Fenêtres"]};
/* métiers dont la spécialité est elle-même un métier */
const REMPLACE=["Bien-être","Médecin"];
const listeSpec=m=>'<option value="">Toutes</option>'+options(SPECIALITES[m]||[]);
const options=l=>l.map(x=>'<option>'+esc(x)+'</option>').join("");
const annuaires=m=>{const l=[...new Set([...metiers().filter(x=>x!=="Autres"),...METIERS])].sort((a,b)=>a.localeCompare(b,"fr"));
  return'<label>Trouver un pro : son métier</label><select id="r_metier"><option value="">Choisir un métier</option>'+l.map(x=>'<option'+(x===m?" selected":"")+'>'+esc(x)+'</option>').join("")+'</select><label>Spécialité (facultatif)</label><select id="r_spec">'+listeSpec(m)+'</select><label>Ville</label><input id="r_ville" placeholder="ex. L\'Isle-Adam" value="'+esc(localStorage.getItem("cc_ville")||"")+'"><label>Site de recherche</label><select id="r_site">'+options(SITES.map(x=>x[0]))+'</select>'+bouton("chercher","🔎 Rechercher")};
/* rubrique : liste des rubriques existantes, ou « Autre » pour en créer une */
const rubriques=()=>metiers().filter(x=>x!=="Autres");
function choixMetier(v){v=v||"";const l=rubriques(),autre=v&&!l.includes(v);
  return'<label>Rubrique</label><select id="m_choix"><option value="">Choisir une rubrique</option>'+l.map(x=>'<option'+(x===v?" selected":"")+'>'+esc(x)+'</option>').join("")+'<option value="__autre"'+(autre?" selected":"")+'>✏️ Autre (nouvelle rubrique)</option></select><input id="metier" aria-label="Nom de la nouvelle rubrique" placeholder="Nom de la nouvelle rubrique" value="'+esc(v)+'" style="margin-top:8px'+(autre?"":";display:none")+'">'}
function mettreRubrique(m){const court=s=>s.toLowerCase().normalize("NFD").replace(/[^a-z]/g,""),x=rubriques().find(r=>court(r).includes(court(m)));
  $("metier").value=x||m;$("m_choix").value=x||"__autre";$("metier").style.display=x?"none":""}
function rendre(){
  const s=D.style,n=D.news;let h="<h1>"+esc(s.titre)+" <i>by "+esc(s.nom)+"</i></h1>";
  if(edit){const p=edit;h+='<h2>Fiche partenaire</h2>'+annuaires(p.metier)+champ("dit","Dicte ou écris la fiche","",1)+bouton("micro","🎤 Dicter",1,"dit")+bouton("remplir","✨ Remplir avec l'IA")+champ("nom","Nom",p.nom)+choixMetier(p.metier)+champ("precision","Précision (spécialité, adresse…), facultatif",p.precision,1)+champ("tel","Téléphone",p.tel)+champ("mail","E-mail",p.mail)+champ("site","Site",p.site)+champ("video","Lien d'une vidéo (YouTube…)",p.video)+photo("fiche","Photo ou logo",p.photo)+bouton("valider","Enregistrer")+bouton("annuler","Annuler",1)+(D.partenaires.some(x=>x.id===p.id)?bouton("supprimer","🗑 Supprimer",1):"")}
  else if(vue==="carnet"){h+=bouton("nouveau","＋ Ajouter un partenaire")+metiers().map(m=>'<h2>'+esc(m)+'</h2>'+D.partenaires.filter(p=>(p.metier||"Autres")===m).map(p=>'<div class="card" data-a="modifier" data-v="'+esc(p.id)+'">'+(img(p.photo)||'<div class="rond">'+esc((p.nom||"?")[0])+'</div>')+'<div><b>'+esc(p.nom)+'</b><small>'+esc(p.tel||p.mail)+'</small></div></div>').join("")).join("")+bouton("pdfC","⬇️ Carnet en PDF",1)}
  else if(vue==="news"){h+=champ("n_mois","Mois",n.mois)+champ("n_notes","Tes idées en vrac, pour que l'IA rédige","",1)+bouton("micro","🎤 Dicter",1,"n_notes")+bouton("rediger","✨ Tout rédiger avec l'IA")+champ("n_mot","Ton mot",n.mot,1)+deux("n_mot")+'<label>Partenaire à l’honneur</label><select id="n_pid"><option value="">Aucun</option>'+D.partenaires.map(p=>'<option value="'+esc(p.id)+'"'+(p.id===n.pid?" selected":"")+'>'+esc(p.nom+" · "+p.metier)+'</option>').join("")+'</select>'+champ("n_accroche","Phrase sur ce partenaire",n.accroche,1)+deux("n_accroche")+champ("n_conseil","Conseil du mois",n.conseil,1)+deux("n_conseil")+champ("n_video","Lien d'une vidéo (facultatif)",n.video)+'<label>Contenu du PDF</label><select id="n_carnet"><option value="oui">Newsletter + tout le carnet</option><option value="non"'+(n.carnet==="non"?" selected":"")+'>Newsletter courte</option></select><h2>Aperçu</h2>'+pagesNews().join("")+bouton("pdfN","⬇️ Newsletter en PDF")}
  else{h+=champ("s_titre","Titre",s.titre)+champ("s_nom","Prénom",s.nom)+champ("s_nomComplet","Nom complet (dernière page)",s.nomComplet)+champ("s_slogan","Phrase sous le titre (couverture)",s.slogan)+photo("cover","Photo de couverture",s.cover)+photo("portrait","Ta photo « À propos »",s.portrait)+champ("s_apropos","À propos",s.apropos,1)+champ("s_tel","Téléphone",s.tel)+champ("s_mail","E-mail",s.mail)+champ("s_site","Site",s.site)+champ("s_reseau","Réseau social",s.reseau)+'<label>Couleur</label><input type="color" id="s_couleur" value="'+esc(s.couleur)+'"><h2>Sauvegarde</h2>'+bouton("exporter","💾 Sauvegarder mes données")+'<label class="b o">📂 Reprendre une sauvegarde<input type="file" accept=".json,application/json" data-import hidden></label>'}
  $("app").innerHTML=h;
  document.querySelector("nav").innerHTML=[["carnet","📒 Carnet"],["news","✉️ Newsletter"],["style","🎨 Mon style"]].map(([k,t])=>'<button data-a="vue" data-v="'+k+'" class="'+(k===vue?"on":"")+'">'+t+'</button>').join("")}
const lire=()=>["nom","metier","precision","tel","mail","site","video"].forEach(k=>{if($(k))edit[k]=$(k).value.trim()});
function telecharger(f,nom){try{f().save(nom+"-"+(D.style.nom||"conciergerie").replace(/[^\p{L}\p{N}]+/gu,"-")+".pdf")}catch(e){console.error(e);alert("Le PDF n'a pas pu être créé.")}}
async function occupe(b,f){const t=b.textContent;b.disabled=true;b.textContent="⏳…";try{await f()}catch{alert("L'IA n'a pas répondu. Vérifie ta connexion et ta clé.")}b.disabled=false;b.textContent=t}
const actions={
  chercher:()=>{const m=$("r_metier").value;if(!m)return alert("Choisis d'abord le métier.");const sp=$("r_spec").value,v=$("r_ville").value.trim();localStorage.setItem("cc_ville",v);
    if(!$("metier").value)mettreRubrique(m);const q=!sp?m:REMPLACE.includes(m)?sp:m+" "+sp;window.open(SITES[$("r_site").selectedIndex][1](q,v),"_blank","noopener")},
  vue:v=>{vue=v;edit=null;rendre();scrollTo(0,0)},micro:v=>dicter(v),
  nouveau:()=>{edit={id:"p"+Date.now(),nom:"",metier:"",tel:"",mail:"",site:"",video:"",photo:""};rendre()},
  modifier:v=>{edit={...D.partenaires.find(p=>p.id===v)};rendre();scrollTo(0,0)},annuler:()=>{edit=null;rendre()},
  valider:()=>{lire();if(!edit.nom)return alert("Il manque le nom.");const i=D.partenaires.findIndex(p=>p.id===edit.id);i<0?D.partenaires.push(edit):D.partenaires[i]=edit;edit=null;sauver();rendre()},
  supprimer:()=>{if(!confirm("Supprimer cette fiche ?"))return;D.partenaires=D.partenaires.filter(p=>p.id!==edit.id);edit=null;sauver();rendre()},
  oter:v=>{if(v==="fiche"){lire();edit.photo=""}else{D.style[v]="";sauver()}rendre()},
  remplir:(v,b)=>occupe(b,async()=>{const r=await ia('Extrais une fiche partenaire de ce texte dicté. N\'invente rien. Réponds uniquement en JSON {"nom":"","metier":"","tel":"","mail":"","site":""}. Texte : '+$("dit").value);lire();for(const k of["nom","metier","tel","mail","site"])if(r[k])edit[k]=String(r[k]);rendre()}),
  rediger:(v,b)=>occupe(b,async()=>{const p=D.partenaires.find(x=>x.id===D.news.pid);const r=await ia('Tu écris la newsletter d\'une conseillère immobilière, en français, chaleureux et simple. N\'invente aucun fait, prix, date ni promesse. Réponds uniquement en JSON {"mot":"3 phrases","accroche":"1 phrase sur le partenaire","conseil":"2 phrases"}. Partenaire : '+(p?p.nom+", "+p.metier:"aucun")+". Ses notes : "+$("n_notes").value);for(const k of["mot","accroche","conseil"])if(r[k]&&(p||k!=="accroche"))remplacer(k,String(r[k]));if(!p)D.news.accroche="";sauver();rendre()}),
  rediger1:(id,b)=>{const p=D.partenaires.find(x=>x.id===D.news.pid);if(id==="n_accroche"&&!p)return alert("Choisis d'abord le partenaire à l'honneur.");
    return occupe(b,async()=>{const quoi={n_mot:"le mot d'introduction (3 phrases)",n_accroche:"une phrase sur le partenaire à l'honneur",n_conseil:"le conseil du mois (2 phrases)"}[id];
      const r=await ia('Tu aides une conseillère immobilière à écrire sa newsletter, en français, chaleureux et simple. Rédige '+quoi+'. N\'invente aucun fait, prix, date ni promesse. Réponds uniquement en JSON {"texte":""}. Partenaire : '+(p?[p.nom,p.precision,p.metier].filter(Boolean).join(", "):"aucun")+". Texte à reformuler : "+($(id).value||"aucun")+". Ses notes : "+($("n_notes").value||"aucune"));
      if(r.texte){remplacer(id.slice(2),String(r.texte));sauver();rendre()}})},
  revenir:id=>{const k=id.slice(2);D.news[k]=AVANT[k].pop();sauver();rendre()},
  pdfC:()=>telecharger(pdfCarnet,"carnet"),pdfN:()=>telecharger(pdfNews,"newsletter"),
  exporter:()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:"application/json"}));a.download="conciergerie-sauvegarde.json";a.click()}};
document.addEventListener("change",e=>{if(e.target.id==="m_choix"){const a=e.target.value==="__autre",z=$("metier");z.value=a?"":e.target.value;z.style.display=a?"":"none";if(a)z.focus()}if(e.target.id==="r_metier")$("r_spec").innerHTML=listeSpec(e.target.value);if(e.target.id==="r_ville")localStorage.setItem("cc_ville",e.target.value.trim())});
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b)actions[b.dataset.a](b.dataset.v,b)});
document.addEventListener("change",async e=>{const t=e.target;
  try{
    if(t.dataset.photo){const d=await reduire(t.files[0]);if(t.dataset.photo==="fiche"){lire();edit.photo=d}else{D.style[t.dataset.photo]=d;sauver()}rendre()}
    else if(t.hasAttribute("data-import")){const j=JSON.parse(await t.files[0].text());if(!Array.isArray(j.partenaires))throw 0;if(confirm("Remplacer les données actuelles par cette sauvegarde ?")){D={style:{...VIDE.style,...j.style},partenaires:j.partenaires,news:{...VIDE.news,...j.news}};sauver();rendre()}}
    else if(/^s_/.test(t.id)){D.style[t.id.slice(2)]=t.value;sauver()}
    else if(/^n_/.test(t.id)&&t.id!=="n_notes"){if(t.id==="n_pid"&&t.value!==D.news.pid){D.news.accroche="";AVANT.accroche=[];document.querySelector('[data-a=revenir][data-v=n_accroche]')?.remove();if($("n_accroche"))$("n_accroche").value=""}D.news[t.id.slice(2)]=t.value;sauver();const l=[...document.querySelectorAll("#app .pg")];if(l.length){l.slice(1).forEach(x=>x.remove());l[0].outerHTML=pagesNews().join("")}}
  }catch{alert("Ce fichier n'a pas pu être lu.")}});
const depart=()=>{D={...structuredClone(VIDE),partenaires:structuredClone(EXEMPLES)};rendre()};
async function dechiffrer(code,buf){
  const c=code.replace(/[^a-z0-9]/gi,"").toLowerCase(),b=await crypto.subtle.importKey("raw",new TextEncoder().encode(c),"PBKDF2",false,["deriveKey"]);
  const k=await crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:buf.slice(0,16),iterations:310000},b,{name:"AES-GCM",length:256},false,["decrypt"]);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:buf.slice(16,28)},k,buf.slice(28))))}
function porte(buf){
  $("app").innerHTML='<h1>La Conciergerie</h1>'+champ("code","Code d\'accès","")+'<button id="ouv">Ouvrir</button><button id="neuf" class="o">Créer ma conciergerie</button><p style="text-align:center;font-size:13px;margin:6px 0">Carnet d\'adresses et newsletter à ton nom</p>';
  $("neuf").onclick=()=>{const nom=(prompt("Ton prénom :")||"").trim();if(!nom)return;D={...structuredClone(VIDE),partenaires:[]};D.style.nom=nom;sauver();vue="style";rendre()};
  const essai=async code=>{try{D=await dechiffrer(code,buf);sauver();history.replaceState(null,"",location.pathname);rendre()}catch{alert("Code incorrect.")}};
  $("ouv").onclick=()=>essai($("code").value);
  if(location.hash.length>1)essai(location.hash.slice(1))}
(async()=>{const s=await ouvrir();if(s){D=s;return rendre()}
  try{const r=await fetch("donnees.enc");if(!r.ok)throw 0;porte(new Uint8Array(await r.arrayBuffer()))}catch{depart()}})();

if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
