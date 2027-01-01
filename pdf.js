/* PDF téléchargé directement : pages 16:9 dessinées avec jsPDF */
const L=297,H=167,CREME="#f8f7f2";
const net=s=>String(s||"").replace(/’/g,"'").replace(/[“”]/g,'"').replace(/…/g,"...").replace(/œ/g,"oe").replace(/Œ/g,"Oe").replace(/[^\n\x20-\x7e\xa0-\xff€–—]/g,"");
const url=u=>{u=String(u||"").trim();return/^https?:\/\//i.test(u)?u:"https://"+u};
function creer(){
  const d=new jspdf.jsPDF({orientation:"landscape",unit:"mm",format:[L,H],compress:true});let n=0;
  for(const k in POLICES){d.addFileToVFS(k+".ttf",POLICES[k]);d.addFont(k+".ttf",k,"normal")}
  const col=()=>D.style.couleur||"#415e4c";
  const page=()=>{if(n++)d.addPage([L,H],"landscape");d.setFillColor(CREME);d.rect(0,0,L,H,"F");d.setTextColor(col())};
  const police=(f,s,t)=>{d.setFont(f==="times"?"Cormorant":s==="bold"?"PoppinsB":"Poppins","normal");d.setFontSize(t)};
  const image=(src,x,y,w,h,couvre)=>{if(!/^data:image\//.test(src||""))return;const p=d.getImageProperties(src),k=(couvre?Math.max:Math.min)(w/p.width,h/p.height),iw=p.width*k,ih=p.height*k;
    if(couvre){d.saveGraphicsState();d.rect(x,y,w,h,null);d.clip();d.discardPath()}
    d.addImage(src,p.fileType,x+(w-iw)/2,y+(h-ih)/2,iw,ih);if(couvre)d.restoreGraphicsState()};
  /* écrit un texte dans une zone, en réduisant la taille jusqu'à ce qu'il tienne */
  const bloc=(txt,x,y,w,hmax,taille,centre)=>{let t=taille,l;for(;;t-=.5){d.setFontSize(t);l=d.splitTextToSize(net(txt),w);if(l.length*t*.48<=hmax||t<=6)break}
    d.text(l,centre?x+w/2:x,y,{align:centre?"center":"left",lineHeightFactor:1.36});return y+l.length*t*.48};
  const titre=(t,y,x,w,centre)=>{police("times","normal",34);const l=d.splitTextToSize(net(t).toUpperCase(),w);d.text(l,centre?x+w/2:x,y,{align:centre?"center":"left"});return y+l.length*12};
  const lien=(texte,u,cx,y)=>{police("helvetica","normal",11);const t=net(texte),w=d.getTextWidth(t);d.textWithLink(t,cx-w/2,y,{url:u});d.setDrawColor(col());d.setLineWidth(.2);d.line(cx-w/2,y+1,cx+w/2,y+1)};
  const video=(u,cx,y)=>{if(!u)return;d.setDrawColor(col());d.setLineWidth(.5);d.roundedRect(cx-25,y-6,50,10,5,5);police("helvetica","bold",11);d.text("Voir la vidéo",cx,y+.5,{align:"center"});d.link(cx-25,y-6,50,10,{url:url(u)})};
  const couverture=sous=>{page();const s=D.style;image(s.cover,L*.65,0,L*.35,H,true);police("times","normal",52);const l=d.splitTextToSize(net(s.titre).toUpperCase(),L*.65-25);d.text(l,12,42);const y=42+l.length*19;d.setFont("Sacramento","normal");d.setFontSize(56);d.text(net("by "+s.nom),32,y+8);police("helvetica","normal",13);bloc([sous,s.slogan].filter(Boolean).join("\n"),15,H-30,L*.65-25,22,13)};
  const fin=()=>{page();const s=D.style;titre(s.nomComplet||s.nom,35,20,L-40,true);let y=62;police("helvetica","normal",13);
    for(const t of[s.tel&&"Tél. "+s.tel,s.mail])if(t){d.text(net(t),L/2,y,{align:"center"});if(t===s.mail)d.link(L/2-50,y-5,100,7,{url:"mailto:"+s.mail});y+=10}
    for(const u of[s.site,s.reseau])if(u){lien(u,url(u),L/2,y);y+=10}};
  return{d,page,police,image,bloc,titre,lien,video,couverture,fin,col,pages:()=>n};
}
function interieurPdf(k){
  const{d}=k,s=D.style,corps=[];
  metiers().forEach(m=>{const l=D.partenaires.filter(p=>(p.metier||"Autres")===m);for(let i=0;i<l.length;i+=2)corps.push({m,l:l.slice(i,i+2)})});
  const m=metiers(),parS=36,nS=Math.max(1,Math.ceil(m.length/parS)),avant=s.apropos?1:0,debut=k.pages()+1;
  for(let i=0;i<nS;i++){k.page();k.titre("Sommaire",28,15,200);m.slice(i*parS,(i+1)*parS).forEach((x,j)=>{const cx=15+Math.floor(j/12)*92,y=50+(j%12)*9.6,no=debut+nS+avant+corps.findIndex(c=>c.m===x);
    k.police("helvetica","bold",13);d.text(String(no),cx,y);k.police("helvetica","normal",13);d.text(d.splitTextToSize(net(x),78)[0],cx+9,y);d.link(cx,y-5,86,7,{pageNumber:no})})}
  if(avant){k.page();k.image(s.portrait,L*.65,0,L*.35,H,true);k.titre("À propos",24,15,L*.65-25);k.police("helvetica","normal",12);k.bloc(s.apropos,15,40,L*.65-28,H-50,12)}
  corps.forEach(c=>{k.page();const y0=k.titre(c.m,26,15,L-30,true);
    c.l.forEach((p,i)=>{const cx=c.l.length===1?L/2:(i?L*.72:L*.28);k.image(p.photo,cx-36,y0+2,72,56);let y=y0+72;
      if(p.precision){k.police("helvetica","normal",14);y=k.bloc(p.precision,cx-60,y,120,20,14,true)+2}
      k.police("helvetica","bold",16);y=k.bloc(p.nom,cx-60,y,120,16,16,true)+2.5;k.police("helvetica","normal",14);
      for(const t of[p.tel,p.mail])if(t){y=k.bloc(t,cx-60,y,120,12,14,true)+2;if(t===p.mail)d.link(cx-50,y-8,100,7,{url:"mailto:"+t})}
      if(p.site){k.lien(p.site.length>55?p.site.slice(0,52)+"...":p.site,url(p.site),cx,y);y+=8}
      k.video(p.video,cx,y+5)})});
}
function pdfCarnet(){const k=creer();k.couverture("Mon carnet d'adresses");interieurPdf(k);k.fin();return k.d}
function pdfNews(){
  const k=creer(),{d}=k,s=D.style,n=D.news,p=D.partenaires.find(x=>x.id===n.pid);
  k.couverture("NEWSLETTER · "+n.mois);
  if(n.mot){k.page();k.image(s.portrait,L*.65,0,L*.35,H,true);const y=k.titre("Le mot "+deNom(s.nom),28,15,L*.65-25);k.police("helvetica","normal",14);k.bloc(n.mot,15,y+8,L*.65-28,H-y-20,14)}
  if(p){k.page();const y0=k.titre("Partenaire à l'honneur",28,15,L-30,true);k.image(p.photo,30,y0+12,90,75);let y=y0+22;
    k.police("helvetica","bold",16);y=k.bloc(p.nom,135,y,140,16,16)+2;
    k.police("helvetica","normal",13);for(const[t,h]of[[p.metier,12],[n.accroche,40],[p.tel,10],[p.mail,10]])if(t)y=k.bloc(t,135,y,140,h,13)+3;
    k.video(p.video,160,y+7)}
  if(n.conseil||n.video){k.page();const y=k.titre("Le conseil du mois",35,20,L-40,true);k.police("helvetica","normal",18);const f=n.conseil?k.bloc(n.conseil,35,y+10,L-70,70,18,true):y+10;k.video(n.video,L/2,f+14)}
  if(n.carnet!=="non")interieurPdf(k);
  k.fin();return d}
