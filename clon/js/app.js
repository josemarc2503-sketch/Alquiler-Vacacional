function getFavoritos() {
  return JSON.parse(localStorage.getItem("estanciaclara_favs") || "[]");
}

function toggleFavorito(id) {
  let favs = getFavoritos();
  if (favs.includes(id)) {
    favs = favs.filter((item) => item !== id);
  } else {
    favs.push(id);
  }
  localStorage.setItem("estanciaclara_favs", JSON.stringify(favs));
  actualizarContadorFavs();
}

function actualizarContadorFavs() {
  const badge = document.getElementById("fav-count");
  if (badge) badge.textContent = getFavoritos().length;
}

function estaDisponible(alojamiento, checkin, checkout) {
  if (!checkin || !checkout) return true;
  return !alojamiento.reservas.some((r) => checkin < r.fin && checkout > r.inicio);
}

function crearTarjetaHTML(item) {
  const esFav = getFavoritos().includes(item.id);
  return `
    <article class="card" data-id="${item.id}">
      <div class="card-media">
        <img src="${item.imagen}" alt="${item.titulo}" loading="lazy">
        <button type="button" class="fav-btn ${esFav ? "saved" : ""}" data-fav="${item.id}" aria-label="Guardar ${item.titulo} en favoritos">
          ${esFav ? "♥" : "♡"}
        </button>
      </div>
      <div class="card-body">
        <div class="card-top">
          <span>${item.ubicacion}</span>
          <span>★ ${item.calificacion}</span>
        </div>
        <span class="card-sub">${item.titulo} · ${item.huespedes} huéspedes</span>
        <div class="card-price">$${item.precioNoche} USD / noche</div>
        <a href="alojamiento.html?id=${item.id}" class="btn btn-outline" style="text-align:center;text-decoration:none;margin-top:6px;">Ver detalle</a>
      </div>
    </article>
  `;
}

function initExplorar() {
  const grid = document.getElementById("listings-grid");
  const mapPanel = document.getElementById("map-panel");
  if (!grid || !mapPanel) return;

  const form = document.getElementById("filter-form");
  const checkinEl = document.getElementById("checkin");
  const checkoutEl = document.getElementById("checkout");
  const categoryEl = document.getElementById("category");
  const resetBtn = document.getElementById("reset-btn");
  const resultsInfo = document.getElementById("results-info");
  const toggleMapBtn = document.getElementById("toggle-map-btn");

  function render() {
    const checkin = checkinEl.value;
    const checkout = checkoutEl.value;
    const cat = categoryEl.value;

    const filtrados = ALOJAMIENTOS.filter((item) => {
      const okCat = cat === "todas" || item.categoria === cat;
      const okFecha = estaDisponible(item, checkin, checkout);
      return okCat && okFecha;
    });

    resultsInfo.textContent = `Mostrando ${filtrados.length} alojamiento(s) disponibles`;
    grid.innerHTML = filtrados.length
      ? filtrados.map(crearTarjetaHTML).join("")
      : `<p>No hay alojamientos disponibles para esas fechas o categoría.</p>`;

    mapPanel.innerHTML = filtrados
      .map(
        (item) => `
        <button type="button" class="map-pin" style="left:${item.coords.x}%;top:${item.coords.y}%"
          onclick="window.location.href='alojamiento.html?id=${item.id}'"
          aria-label="Ver ${item.titulo} por $${item.precioNoche} la noche">
          $${item.precioNoche}
        </button>`
      )
      .join("");
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (checkinEl.value && checkoutEl.value && checkoutEl.value <= checkinEl.value) {
      alert("La fecha de salida debe ser posterior a la de llegada.");
      return;
    }
    render();
  });

  resetBtn.addEventListener("click", () => {
    checkinEl.value = "";
    checkoutEl.value = "";
    categoryEl.value = "todas";
    render();
  });

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-fav]");
    if (!btn) return;
    toggleFavorito(Number(btn.dataset.fav));
    render();
  });

  toggleMapBtn.addEventListener("click", () => {
    const abierto = mapPanel.classList.toggle("open");
    toggleMapBtn.textContent = abierto ? "Mostrar lista" : "Mostrar mapa";
  });

  render();
}

function initDetalle() {
  const container = document.getElementById("detail-container");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id")) || 1;
  const item = ALOJAMIENTOS.find((a) => a.id === id) || ALOJAMIENTOS[0];

  container.innerHTML = `
    <h1>${item.titulo}</h1>
    <p class="card-sub">${item.ubicacion} · ★ ${item.calificacion} · ${item.habitaciones} hab.</p>
    <img src="${item.imagen}" alt="${item.titulo}" class="detail-hero">
    <div class="detail-grid">
      <div>
        <h2>Sobre este espacio</h2>
        <p>${item.descripcion}</p>
        <h3>Comodidades incluidas</h3>
        <ul>${item.servicios.map((s) => `<li>${s}</li>`).join("")}</ul>
      </div>
      <aside class="calc-box">
        <h2>$${item.precioNoche} USD <span class="card-sub">/ noche</span></h2>
        <label class="field"><span>Llegada</span><input type="date" id="det-in"></label>
        <label class="field"><span>Salida</span><input type="date" id="det-out"></label>
        <p id="calc-result" class="card-sub">Selecciona tus fechas para calcular la estadía.</p>
        <button type="button" id="det-fav" class="btn btn-primary">Guardar en favoritos</button>
      </aside>
    </div>
  `;

  const detIn = document.getElementById("det-in");
  const detOut = document.getElementById("det-out");
  const calcResult = document.getElementById("calc-result");

  function calcular() {
    if (!detIn.value || !detOut.value) return;
    const d1 = new Date(detIn.value);
    const d2 = new Date(detOut.value);
    const noches = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
    if (noches <= 0) {
      calcResult.textContent = "La fecha de salida debe ser posterior a la llegada.";
      return;
    }
    if (!estaDisponible(item, detIn.value, detOut.value)) {
      calcResult.textContent = "Fechas no disponibles para este alojamiento.";
      return;
    }
    calcResult.innerHTML = `<strong>${noches} noche(s) × $${item.precioNoche} = $${noches * item.precioNoche} USD</strong> (Disponible)`;
  }

  detIn.addEventListener("change", calcular);
  detOut.addEventListener("change", calcular);
  document.getElementById("det-fav").addEventListener("click", () => {
    toggleFavorito(item.id);
    alert("Actualizado en tus favoritos.");
  });
}

function initFavoritos() {
  const grid = document.getElementById("favorites-grid");
  if (!grid) return;

  function renderFavs() {
    const favs = getFavoritos();
    const lista = ALOJAMIENTOS.filter((a) => favs.includes(a.id));
    grid.innerHTML = lista.length
      ? lista.map(crearTarjetaHTML).join("")
      : `<p class="card-sub">Aún no tienes alojamientos guardados. Ve a <a href="index.html">Explorar</a> para añadir favoritos.</p>`;
  }

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-fav]");
    if (!btn) return;
    toggleFavorito(Number(btn.dataset.fav));
    renderFavs();
  });

  renderFavs();
}

document.addEventListener("DOMContentLoaded", () => {
  actualizarContadorFavs();
  initExplorar();
  initDetalle();
  initFavoritos();
});