// Service Worker básico do app Alanis Fashion Hair
self.addEventListener("install", (event) => {
  console.log("💅 Service Worker instalado");
  event.waitUntil(
    caches.open("alanis-cache").then((cache) => {
      return cache.addAll([
        "./",
        "./index.html",
        "./css/home.css",
        "./img/logo.png",
        "./paginas/sobre/sobre.html",
        "./paginas/datas_comemorativas/datas_comemorativas.html",
        "./paginas/financeiro/login.html",
        "./paginas/agenda"
      ]);
    })
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});

