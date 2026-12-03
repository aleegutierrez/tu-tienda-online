// ===============================
// UTILIDADES
// ===============================
const formatoPrecio = (n) =>
  "$" + Number(n).toLocaleString("es-AR");

const escapar = (txt) =>
  String(txt).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

// ===============================
// MENÚ HAMBURGUESA
// ===============================
const hamburguesa = document.getElementById("hamburguesa");
const menu = document.getElementById("menu");
if (hamburguesa && menu) {
  hamburguesa.addEventListener("click", () => menu.classList.toggle("activo"));
}

// ===============================
// CARRITO (guardado en localStorage)
// El carrito guarda solo { id, cantidad }; el precio y el nombre
// se leen siempre del catálogo, así no se pueden alterar desde el navegador.
// ===============================
let carrito = [];
try {
  carrito = JSON.parse(localStorage.getItem("carrito")) || [];
} catch (e) {
  carrito = [];
}

function guardarCarrito() {
  try { localStorage.setItem("carrito", JSON.stringify(carrito)); } catch (e) {}
  actualizarContador();
}

function buscarProducto(id) {
  return PRODUCTOS.find((p) => p.id === id);
}

// Elimina del carrito productos que ya no existen en el catálogo
carrito = carrito.filter((i) => buscarProducto(i.id) && i.cantidad > 0);

function agregarAlCarrito(id) {
  const producto = buscarProducto(id);
  if (!producto) return;
  const existente = carrito.find((i) => i.id === id);
  if (existente) existente.cantidad++;
  else carrito.push({ id, cantidad: 1 });
  guardarCarrito();
  mostrarToast(`${producto.nombre} agregado al carrito`);
}

function cambiarCantidad(id, delta) {
  const item = carrito.find((i) => i.id === id);
  if (!item) return;
  item.cantidad += delta;
  if (item.cantidad <= 0) carrito = carrito.filter((i) => i.id !== id);
  guardarCarrito();
  mostrarCarrito();
}

function eliminarDelCarrito(id) {
  carrito = carrito.filter((i) => i.id !== id);
  guardarCarrito();
  mostrarCarrito();
}

function vaciarCarrito() {
  carrito = [];
  guardarCarrito();
  mostrarCarrito();
}

function totalCarrito() {
  return carrito.reduce((suma, i) => suma + buscarProducto(i.id).precio * i.cantidad, 0);
}

function actualizarContador() {
  const cantidad = carrito.reduce((s, i) => s + i.cantidad, 0);
  document.querySelectorAll(".carrito-contador").forEach((el) => {
    el.textContent = cantidad;
    el.style.display = cantidad > 0 ? "flex" : "none";
  });
}

// ===============================
// NOTIFICACIÓN (reemplaza al alert)
// ===============================
function mostrarToast(texto) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = texto;
  toast.classList.add("visible");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove("visible"), 2200);
}

// ===============================
// CATÁLOGO (tienda.html y destacados del inicio)
// ===============================
function tarjetaProducto(p) {
  return `
    <article class="producto-card">
      <div class="producto-img"><img src="${p.imagen}" alt="${escapar(p.nombre)}" loading="lazy"></div>
      <div class="producto-info">
        <span class="producto-categoria">${escapar(p.categoria)}</span>
        <h3>${escapar(p.nombre)}</h3>
        <p>${escapar(p.descripcion)}</p>
        <div class="producto-pie">
          <span class="producto-precio">${formatoPrecio(p.precio)}</span>
          <button class="btn" onclick="agregarAlCarrito('${p.id}')">Agregar</button>
        </div>
      </div>
    </article>`;
}

function mostrarCatalogo() {
  const grilla = document.getElementById("catalogo");
  if (!grilla) return;

  const filtros = document.getElementById("filtros");
  const categorias = ["Todos", ...new Set(PRODUCTOS.map((p) => p.categoria))];

  function pintar(categoria) {
    const lista = categoria === "Todos" ? PRODUCTOS : PRODUCTOS.filter((p) => p.categoria === categoria);
    grilla.innerHTML = lista.map(tarjetaProducto).join("");
  }

  if (filtros) {
    filtros.innerHTML = categorias
      .map((c, i) => `<button class="filtro ${i === 0 ? "activo" : ""}" data-cat="${c}">${c}</button>`)
      .join("");
    filtros.addEventListener("click", (e) => {
      const btn = e.target.closest(".filtro");
      if (!btn) return;
      filtros.querySelectorAll(".filtro").forEach((b) => b.classList.remove("activo"));
      btn.classList.add("activo");
      pintar(btn.dataset.cat);
    });
  }
  pintar("Todos");
}

function mostrarDestacados() {
  const cont = document.getElementById("destacados");
  if (!cont) return;
  cont.innerHTML = PRODUCTOS.slice(0, 3).map(tarjetaProducto).join("");
}

// ===============================
// PÁGINA DEL CARRITO
// ===============================
function mostrarCarrito() {
  const contenedor = document.getElementById("carrito-items");
  const totalTexto = document.getElementById("carrito-total");
  const resumen = document.getElementById("carrito-resumen");
  const vacio = document.getElementById("carrito-vacio");
  if (!contenedor || !totalTexto) return;

  if (carrito.length === 0) {
    contenedor.innerHTML = "";
    if (vacio) vacio.style.display = "block";
    if (resumen) resumen.style.display = "none";
    return;
  }
  if (vacio) vacio.style.display = "none";
  if (resumen) resumen.style.display = "flex";

  contenedor.innerHTML = carrito
    .map((item) => {
      const p = buscarProducto(item.id);
      return `
      <div class="carrito-item">
        <img src="${p.imagen}" alt="${escapar(p.nombre)}">
        <div class="carrito-datos">
          <span class="nombre">${escapar(p.nombre)}</span>
          <span class="unitario">${formatoPrecio(p.precio)} c/u</span>
        </div>
        <div class="cantidad">
          <button onclick="cambiarCantidad('${p.id}', -1)" aria-label="Quitar uno">−</button>
          <span>${item.cantidad}</span>
          <button onclick="cambiarCantidad('${p.id}', 1)" aria-label="Agregar uno">+</button>
        </div>
        <span class="precio">${formatoPrecio(p.precio * item.cantidad)}</span>
        <button class="eliminar" onclick="eliminarDelCarrito('${p.id}')" aria-label="Eliminar">✖</button>
      </div>`;
    })
    .join("");

  totalTexto.textContent = formatoPrecio(totalCarrito());
}

// ===============================
// FINALIZAR COMPRA
// Simulación: no cobra nada. Para cobrar de verdad hay que conectar
// una pasarela (Mercado Pago, Stripe, etc.) con un backend.
// ===============================
function finalizarCompra() {
  if (carrito.length === 0) {
    mostrarToast("El carrito está vacío");
    return;
  }
  const total = totalCarrito();
  const numero = "NS-" + Date.now().toString().slice(-6);
  vaciarCarrito();
  const confirmacion = document.getElementById("confirmacion");
  if (confirmacion) {
    confirmacion.innerHTML = `
      <h2>¡Gracias por tu compra! 🎉</h2>
      <p>Tu pedido <strong>${numero}</strong> por <strong>${formatoPrecio(total)}</strong> fue registrado.</p>
      <a class="btn" href="tienda.html">Seguir comprando</a>`;
    confirmacion.style.display = "block";
    confirmacion.scrollIntoView({ behavior: "smooth" });
  }
}

// ===============================
// FORMULARIO DE CONTACTO
// ===============================
const formContacto = document.querySelector(".form-contacto");
if (formContacto) {
  formContacto.addEventListener("submit", (e) => {
    e.preventDefault();
    mostrarToast("¡Mensaje enviado! Te respondemos pronto.");
    formContacto.reset();
  });
}

// ===============================
// INICIO
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  actualizarContador();
  mostrarCatalogo();
  mostrarDestacados();
  mostrarCarrito();
});
