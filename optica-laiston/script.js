const productos = {
    "vulk-kirt-lg-blue": {
        nombre: "VULK KIRT LG BLUE",
        precio: 89900,
        imagen: "img/lentes1.avif",
        descripcion: "Modelo de la marca Vulk.",
        caracteristicas: ["Marca: Vulk", "Modelo: KIRT LG BLUE"]
    },
    "rusty-uana-sil-bkc-s10": {
        nombre: "RUSTY UANA SIL.BKC/S10",
        precio: 74500,
        imagen: "img/lentes2.avif",
        descripcion: "Anteojo de sol con frente de metal, patillas de acetato y lentes polarizadas.",
        caracteristicas: ["Frente de metal y patillas de acetato", "Lentes polarizadas", "100 % de protección UVA y UVB"]
    },
    "blue-blocker-rojo": {
        nombre: "Blue Blocker Rojo 550 nm",
        precio: 96000,
        imagen: "img/lentes3.webp",
        descripcion: "Anteojo de la marca Lens con montura rectangular unisex y filtro rojo, pensado para pantallas y sesiones de gaming.",
        caracteristicas: ["Marca: Lens", "Montura rectangular unisex", "Filtro rojo para pantallas y gaming"]
    }
};
const carrito = {};
const formatoMoneda = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
});
const numeroWhatsApp = "5493874441254";
const panelCarrito = document.querySelector("#panel-carrito");
const modalDetallesProducto = document.querySelector("#modal-detalles-producto");
const fondoCarrito = document.querySelector("#fondo-carrito");
const contenidoDetrasDelCarrito = document.querySelectorAll(".encabezado-sitio, main, .pie-sitio");
const botonMenu = document.querySelector("#boton-menu");
const navegacionPrincipal = document.querySelector("#navegacion-principal");
let elementoQueAbrioCarrito = null;

function crearUrlWhatsApp(mensaje) {
    return `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`;
}

function abrirFichaProducto(idProducto) {
    const producto = productos[idProducto];
    const listaCaracteristicas = document.querySelector("#caracteristicas-detalle-producto");
    const imagen = document.querySelector("#imagen-detalle-producto");

    document.querySelector("#nombre-detalle-producto").textContent = producto.nombre;
    document.querySelector("#descripcion-detalle-producto").textContent = producto.descripcion;
    document.querySelector("#precio-detalle-producto").textContent = formatoMoneda.format(producto.precio);
    document.querySelector("#agregar-detalle-producto").dataset.add = idProducto;
    imagen.src = producto.imagen;
    imagen.alt = producto.nombre;
    listaCaracteristicas.replaceChildren();
    producto.caracteristicas.forEach((caracteristica) => {
        const elemento = document.createElement("li");
        elemento.textContent = caracteristica;
        listaCaracteristicas.append(elemento);
    });

    modalDetallesProducto.showModal();
}

function renderizarCarrito() {
    const contenedorCarrito = document.querySelector("#articulos-carrito");
    const productosEnCarrito = Object.entries(carrito);
    const cantidadTotal = productosEnCarrito.reduce((acumulado, [, cantidad]) => acumulado + cantidad, 0);
    const total = productosEnCarrito.reduce((acumulado, [idProducto, cantidad]) => acumulado + productos[idProducto].precio * cantidad, 0);

    document.querySelector("#cantidad-carrito").textContent = cantidadTotal;
    document.querySelector("#cantidad-titulo-carrito").textContent = `(${cantidadTotal})`;
    document.querySelector("#total-carrito").textContent = formatoMoneda.format(total);
    document.querySelector("#vaciar-carrito").disabled = cantidadTotal === 0;
    document.querySelector("#enviar-pedido").disabled = cantidadTotal === 0;

    if (productosEnCarrito.length === 0) {
        contenedorCarrito.innerHTML = '<p class="carrito-vacio">Todavía no sumaste anteojos.</p>';
        return;
    }

    contenedorCarrito.innerHTML = productosEnCarrito.map(([idProducto, cantidad]) => `
        <article class="articulo-carrito">
            <div><h3>${productos[idProducto].nombre}</h3><p>${formatoMoneda.format(productos[idProducto].precio)} c/u</p></div>
            <div class="control-cantidad">
                <button type="button" data-change="${idProducto}" data-step="-1" aria-label="Quitar uno de ${productos[idProducto].nombre}">−</button>
                <span>${cantidad}</span>
                <button type="button" data-change="${idProducto}" data-step="1" aria-label="Sumar uno de ${productos[idProducto].nombre}">+</button>
            </div>
        </article>
    `).join("");
}

function establecerCarritoAbierto(estaAbierto) {
    const estabaAbierto = panelCarrito.getAttribute("aria-hidden") === "false";
    if (estabaAbierto === estaAbierto) return;

    if (estaAbierto) elementoQueAbrioCarrito = document.activeElement;

    panelCarrito.classList.toggle("abierto", estaAbierto);
    panelCarrito.setAttribute("aria-hidden", String(!estaAbierto));
    panelCarrito.inert = !estaAbierto;
    fondoCarrito.hidden = !estaAbierto;
    contenidoDetrasDelCarrito.forEach((elemento) => {
        elemento.inert = estaAbierto;
    });
    document.body.classList.toggle("carrito-abierto", estaAbierto);

    if (estaAbierto) {
        document.querySelector("#cerrar-carrito").focus();
        return;
    }

    const elementoParaEnfocar = elementoQueAbrioCarrito instanceof HTMLElement
        && document.contains(elementoQueAbrioCarrito)
        ? elementoQueAbrioCarrito
        : document.querySelector("#abrir-carrito");
    elementoParaEnfocar.focus();
    elementoQueAbrioCarrito = null;
}

function establecerMenuAbierto(estaAbierto) {
    navegacionPrincipal.classList.toggle("abierto", estaAbierto);
    botonMenu.setAttribute("aria-expanded", String(estaAbierto));
    botonMenu.setAttribute("aria-label", estaAbierto ? "Cerrar menú" : "Abrir menú");
}

botonMenu.addEventListener("click", () => {
    establecerMenuAbierto(botonMenu.getAttribute("aria-expanded") !== "true");
});
navegacionPrincipal.querySelectorAll("a").forEach((enlace) => {
    enlace.addEventListener("click", () => establecerMenuAbierto(false));
});
document.addEventListener("click", (evento) => {
    if (!navegacionPrincipal.classList.contains("abierto")) return;
    if (navegacionPrincipal.contains(evento.target) || botonMenu.contains(evento.target)) return;
    establecerMenuAbierto(false);
});
window.addEventListener("resize", () => {
    if (window.innerWidth > 900) establecerMenuAbierto(false);
});

document.querySelectorAll("[data-add]").forEach((botonComprar) => {
    botonComprar.addEventListener("click", () => {
        const idProducto = botonComprar.dataset.add;
        if (modalDetallesProducto.open) modalDetallesProducto.close();
        carrito[idProducto] = (carrito[idProducto] || 0) + 1;
        renderizarCarrito();
        establecerCarritoAbierto(true);
    });
});

document.querySelectorAll("[data-ver-producto]").forEach((botonDetalle) => {
    botonDetalle.addEventListener("click", () => {
        abrirFichaProducto(botonDetalle.dataset.verProducto);
    });
});

document.querySelector("#cerrar-modal-producto").addEventListener("click", () => modalDetallesProducto.close());
modalDetallesProducto.addEventListener("click", (evento) => {
    if (evento.target === modalDetallesProducto) modalDetallesProducto.close();
});

document.querySelector("#articulos-carrito").addEventListener("click", (evento) => {
    const botonCambio = evento.target.closest("[data-change]");
    if (!botonCambio) return;
    const idProducto = botonCambio.dataset.change;
    carrito[idProducto] += Number(botonCambio.dataset.step);
    if (carrito[idProducto] <= 0) delete carrito[idProducto];
    renderizarCarrito();
});

document.querySelector("#abrir-carrito").addEventListener("click", () => establecerCarritoAbierto(true));
document.querySelector("#cerrar-carrito").addEventListener("click", () => establecerCarritoAbierto(false));
fondoCarrito.addEventListener("click", () => establecerCarritoAbierto(false));
document.querySelector("#vaciar-carrito").addEventListener("click", () => {
    Object.keys(carrito).forEach((idProducto) => delete carrito[idProducto]);
    renderizarCarrito();
});
document.querySelector("#enviar-pedido").addEventListener("click", () => {
    const productosEnCarrito = Object.entries(carrito);
    if (productosEnCarrito.length === 0) return;

    const lineasPedido = productosEnCarrito.map(([idProducto, cantidad]) =>
        `- ${productos[idProducto].nombre} x ${cantidad}: ${formatoMoneda.format(productos[idProducto].precio * cantidad)}`
    );
    const total = productosEnCarrito.reduce((acumulado, [idProducto, cantidad]) => acumulado + productos[idProducto].precio * cantidad, 0);
    const mensaje = [
        "Hola Óptica Laiston, quiero consultar por este pedido:",
        ...lineasPedido,
        `Total estimado: ${formatoMoneda.format(total)}`
    ].join("\n");
    window.open(crearUrlWhatsApp(mensaje), "_blank", "noopener,noreferrer");
});
document.querySelector("#formulario-contacto").addEventListener("submit", (evento) => {
    evento.preventDefault();
    const datosFormulario = new FormData(evento.currentTarget);
    const mensaje = [
        "Hola Óptica Laiston, quiero hacer una consulta.",
        `Nombre: ${datosFormulario.get("name")}`,
        `Teléfono: ${datosFormulario.get("phone")}`,
        `Correo: ${datosFormulario.get("email") || "No indicado"}`,
        `Motivo: ${datosFormulario.get("topic")}`,
        `Mensaje: ${datosFormulario.get("message")}`
    ].join("\n");
    window.open(crearUrlWhatsApp(mensaje), "_blank", "noopener,noreferrer");
});
document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") {
        if (modalDetallesProducto.open) {
            modalDetallesProducto.close();
            return;
        }

        establecerCarritoAbierto(false);
        establecerMenuAbierto(false);
        return;
    }

    if (evento.key !== "Tab" || panelCarrito.getAttribute("aria-hidden") !== "false") return;

    const elementosEnfocables = panelCarrito.querySelectorAll(
        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
    );
    const primerElemento = elementosEnfocables[0];
    const ultimoElemento = elementosEnfocables[elementosEnfocables.length - 1];
    const focoFueraDelCarrito = !panelCarrito.contains(document.activeElement);

    if (evento.shiftKey && (document.activeElement === primerElemento || focoFueraDelCarrito)) {
        evento.preventDefault();
        ultimoElemento.focus();
    } else if (!evento.shiftKey && (document.activeElement === ultimoElemento || focoFueraDelCarrito)) {
        evento.preventDefault();
        primerElemento.focus();
    }
});

renderizarCarrito();
