let imported = [];
let prepared = [];
const $ = id => document.getElementById(id);
$("inbox-file").addEventListener("change", async e => {
  const file=e.target.files[0]; if(!file)return;
  try {
    imported=JSON.parse(await file.text());
    $("inbox-list").innerHTML=imported.length?imported.map(x=>`<div class="inbox-item"><div class="card-meta"><span class="category">${esc(x.source||"Source")}</span><time>${esc(x.date||"")}</time></div><h3>${esc(x.title||"Sans titre")}</h3><p>${esc(x.summary||"")}</p><a href="${url(x.link)}" target="_blank" rel="noopener">Ouvrir la source ↗</a></div>`).join(""):'<p>Aucun nouveau sujet.</p>';
    $("status").textContent=imported.length+" sujet(s) importé(s).";
  } catch { $("status").textContent="Fichier JSON invalide."; }
});
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function url(s=""){try{let u=new URL(s);return ["https:","http:"].includes(u.protocol)?u.href:"#"}catch{return "#"}}
function renderPrepared(){ $("prepared-list").innerHTML=prepared.map((a,i)=>`<div class="inbox-item"><div class="card-meta"><span class="category">${esc(a.category)}</span><span>À publier après validation GitHub</span></div><h3>${esc(a.title)}</h3><p>${esc(a.summary)}</p><button class="admin-btn" data-remove="${i}">Retirer</button></div>`).join("");}
$("prepared-list").addEventListener("click",e=>{const b=e.target.closest("[data-remove]");if(b){prepared.splice(Number(b.dataset.remove),1);renderPrepared();}});
$("copy-prompt").addEventListener("click",async()=>{
 const prompt=`Tu es assistant de rédaction pour « Les bonnes choses Françaises », un journal numérique francophone. À partir du sujet et de la source ci-dessous, prépare une proposition d'article originale et prudente. N'invente aucun fait, chiffre, citation ou contexte. Distingue clairement les faits confirmés des éléments incertains. Ne recopie pas l'article source. Rédige un titre, un résumé de 2 à 3 phrases, puis un article structuré de 350 à 500 mots avec des liens vers les sources. Si les informations sont insuffisantes, dis-le au lieu de compléter par supposition. L'article doit être relu et vérifié par un humain avant publication.\n\nSujet collecté :\n${JSON.stringify(imported,null,2)}\n\nRetourne aussi une fiche courte : rubrique suggérée, date, source principale et points à vérifier.`;
 try{await navigator.clipboard.writeText(prompt);$("status").textContent="Prompt copié. Colle-le dans ChatGPT pour préparer une proposition, puis vérifie-la."; }catch{$("status").textContent="Copie non disponible dans ce navigateur."; }
});
$("add-article").addEventListener("click",()=>{
 const title=$("title").value.trim(),summary=$("summary").value.trim(),source=$("source").value.trim(),date=$("date").value;
 if(!title||!summary||!source||!date){$("status").textContent="Complète le titre, le résumé, la source et la date.";return;}
 if(!url(source).startsWith("http")){$("status").textContent="Le lien source doit être une adresse HTTP ou HTTPS valide.";return;}
 prepared.push({title,category:$("category").value,summary,source_url:source,date,status:"published",author:"Rédaction assistée par IA"});
 $("title").value="";$("summary").value="";$("source").value="";renderPrepared();$("status").textContent="Article ajouté à ta liste d'export. Il n'est pas encore en ligne.";
});
$("export").addEventListener("click",()=>{
 if(!prepared.length){$("status").textContent="Aucun article à exporter.";return;}
 const blob=new Blob([JSON.stringify(prepared,null,2)],{type:"application/json"}),a=document.createElement("a");
 a.href=URL.createObjectURL(blob);a.download="articles-valides.json";a.click();URL.revokeObjectURL(a.href);
 $("status").textContent="Export créé. Remplace ou fusionne son contenu avec articles.json après relecture.";
});
