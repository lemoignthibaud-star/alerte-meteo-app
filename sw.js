/* Service worker – Alerte météo exploitation
   Coquille de l'appli en cache (fonctionne hors ligne), polices et bibliothèque Excel mises en cache,
   prévisions et géocodage toujours demandés au réseau (la page garde les dernières prévisions reçues). */
const VERSION = "alerte-meteo-v3";
const COQUILLE = ["./", "./index.html", "./manifest.webmanifest",
  "./icones/icone-32.png", "./icones/icone-180.png", "./icones/icone-192.png", "./icones/icone-512.png", "./icones/icone-maskable-512.png"];
const RESSOURCES = ["fonts.googleapis.com", "fonts.gstatic.com", "cdnjs.cloudflare.com"];

self.addEventListener("install", ev => {
  ev.waitUntil(caches.open(VERSION).then(c => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", ev => {
  ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const avecDelai = (p, ms) => Promise.race([p, new Promise((_, ko) => setTimeout(() => ko(new Error("délai")), ms))]);

self.addEventListener("fetch", ev => {
  const req = ev.request;
  if(req.method !== "GET") return;
  const url = new URL(req.url);

  // Page de l'appli : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
  if(url.origin === location.origin && (req.mode === "navigate" || url.pathname.endsWith("/index.html") || url.pathname.endsWith("/"))){
    ev.respondWith(avecDelai(fetch(req), 4000)
      .then(r => { const copie = r.clone(); caches.open(VERSION).then(c => c.put("./index.html", copie)); return r; })
      .catch(() => caches.match("./index.html").then(r => r || caches.match("./"))));
    return;
  }
  // Fichiers de l'appli : cache d'abord
  if(url.origin === location.origin){
    ev.respondWith(caches.match(req).then(r => r || fetch(req).then(rep => { const copie = rep.clone(); caches.open(VERSION).then(c => c.put(req, copie)); return rep; })));
    return;
  }
  // Polices et bibliothèque Excel : cache, puis rafraîchissement en arrière-plan
  if(RESSOURCES.includes(url.hostname)){
    ev.respondWith(caches.open(VERSION).then(c => c.match(req).then(enCache => {
      const reseau = fetch(req).then(rep => { if(rep.ok || rep.type === "opaque") c.put(req, rep.clone()); return rep; }).catch(() => enCache);
      return enCache || reseau;
    })));
  }
  // Prévisions (Open-Meteo), géocodage (IGN, geo.api.gouv.fr) : non interceptés
});
