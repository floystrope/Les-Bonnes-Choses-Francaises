const grid = document.getElementById("news-grid");
const filters = document.getElementById("filters");
let allArticles = [];
let currentCategory = "Toutes";
const fmt = value => {
  if (!value) return "Date non précisée";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : new Intl.DateTimeFormat("fr-FR",{day:"2-digit",month:"long",year:"numeric"}).format(d);
};
function render() {
  const list = allArticles.filter(a => a.status === "published" && (currentCategory === "Toutes" || a.category === currentCategory));
  if (!list.length) {
    grid.innerHTML = '<div class="empty-state"><div>✳</div><p>Aucun article publié dans cette rubrique pour le moment.<br>Les prochaines publications apparaîtront ici après validation.</p></div>';
    return;
  }
  grid.innerHTML = list.sort((a,b)=>new Date(b.date)-new Date(a.date)).map(a => `
    <article class="news-card">
      <div class="card-meta"><span class="category">${escapeHTML(a.category || "Actualité")}</span><time>${fmt(a.date)}</time></div>
      <h3>${escapeHTML(a.title)}</h3>
      <p>${escapeHTML(a.summary || "")}</p>
      <div class="card-bottom"><span>${escapeHTML(a.author || "La rédaction")}</span><a href="${safeURL(a.source_url)}" target="_blank" rel="noopener noreferrer">Voir la source ↗</a></div>
    </article>`).join("");
}
function escapeHTML(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function safeURL(s=""){try{const u=new URL(s);return ["https:","http:"].includes(u.protocol)?u.href:"#"}catch{return "#"}}
filters?.addEventListener("click",e=>{const b=e.target.closest("button[data-category]");if(!b)return;currentCategory=b.dataset.category;filters.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));render();});
document.querySelectorAll("[data-jump]").forEach(a=>a.addEventListener("click",()=>{currentCategory=a.dataset.jump;filters.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x.dataset.category===currentCategory));render();}));
fetch("articles.json").then(r=>{if(!r.ok)throw new Error("Fichier indisponible");return r.json();}).then(data=>{
  allArticles=Array.isArray(data)?data:[];
  document.getElementById("updated").textContent="Mis à jour le "+fmt(new Date().toISOString());
  const first=allArticles.find(a=>a.status==="published");
  if(first)document.getElementById("ticker-text").textContent=first.title;
  render();
}).catch(()=>{grid.innerHTML='<div class="empty-state"><p>Le journal est prêt à recevoir ses premières publications.<br>Les articles validés apparaîtront ici.</p></div>';});
document.getElementById("year").textContent=new Date().getFullYear();
