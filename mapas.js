// En iPhone y iPad las rutas se abren en la app de Google Maps, sin pasar por el navegador.
// Así, al volver, sigue la ficha donde estaba. En Android y ordenador el enlace normal ya funciona bien.
{
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const G = /^https:\/\/www\.google\.com\/maps\//, K = "ruta:" + location.pathname.replace(/[^/]*$/, "");
const quita = () => document.getElementById("mapsel")?.remove();
let t = 0;
// Si el iPhone cierra la app mientras se conduce, al abrirla de nuevo va a la última ficha (durante una hora)
const recuerda = () => { const m = location.hash.match(/^#(?:[fvpi]-|\/e\/)([^/]+)/); if (m) try { localStorage.setItem(K, JSON.stringify([m[1], Date.now()])); } catch (e) {} };
window.ultimaRuta = () => { try { const [id, h] = JSON.parse(localStorage.getItem(K)) || []; localStorage.removeItem(K); return id && Date.now() - h < 36e5 ? id : ""; } catch (e) { return ""; } };
const apple = u => { const q = new URL(u).searchParams, p = new URLSearchParams(); if (q.get("destination")) { if (q.get("origin")) p.set("saddr", q.get("origin")); p.set("daddr", q.get("destination")); p.set("dirflg", "d"); } else p.set("q", q.get("query") || ""); return "maps://?" + p.toString().replace(/\+/g, "%20"); };
function elige(u) {
  quita(); const d = document.createElement("div"), b = "display:flex;align-items:center;justify-content:center;width:100%;min-height:62px;border-radius:10px;border:3px solid #14181c;font:700 20px sans-serif;text-decoration:none;box-sizing:border-box;cursor:pointer;";
  d.id = "mapsel"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Abrir la ruta");
  d.style.cssText = "position:fixed;inset:auto 0 0;z-index:99;background:#fff;color:#14181c;padding:18px 16px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -6px 30px rgba(0,0,0,.45);display:grid;gap:10px;font:500 18px sans-serif";
  d.innerHTML = `<b style="font-size:21px">¿No se ha abierto Google Maps?</b><span>Puede que no esté instalado en este móvil.</span><a id="ms-a" style="${b}background:#e2f01f;color:#14181c">Abrir en Mapas de Apple</a><a id="ms-w" target="_blank" rel="noopener" style="${b}background:#fff;color:#14181c">Abrir en el navegador</a><button type="button" id="ms-c" style="${b}background:#14181c;color:#fff">Cerrar</button>`;
  document.body.append(d); d.querySelector("#ms-a").href = apple(u); d.querySelector("#ms-w").href = u; d.querySelector("#ms-w").dataset.web = "1";
  d.addEventListener("click", e => { if (e.target.closest("a,button")) setTimeout(quita, 50); });
}
document.addEventListener("click", e => {
  const a = e.target.closest?.("a[href]"); if (!a || !G.test(a.href)) return;
  recuerda(); if (!IOS || a.dataset.web) return;
  e.preventDefault(); quita(); clearTimeout(t); const u = a.href;
  t = setTimeout(() => { if (!document.hidden) elige(u); }, 2500);
  location.href = u.replace(/^https:/, "comgooglemapsurl:");
}, true);
document.addEventListener("visibilitychange", () => { if (document.hidden) { clearTimeout(t); quita(); } });
}
