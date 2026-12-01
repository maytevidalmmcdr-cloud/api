const API_URL = "http://crudproductos.atwebpages.com/API";
const formProducto = document.getElementById("formProducto");
const productoId = document.getElementById("productoId");
const nombreInput = document.getElementById("nombre");
const precioInput = document.getElementById("precio");
const stockInput = document.getElementById("stock");
const tablaProductos = document.getElementById("tablaProductos");
const tituloForm = document.getElementById("tituloForm");
const btnCancelar = document.getElementById("btnCancelar");

document.addEventListener("DOMContentLoaded", () => {
  obtenerProductos();
});

async function obtenerProductos() {
  try {
    const res = await fetch(`${API_URL}/seleccionarTodos.php`);




    const data = await res.json();

    tablaProductos.innerHTML = "";

    if (!Array.isArray(data) || data.length === 0) {
      tablaProductos.innerHTML = `
        <tr>
          <td colspan="5" class="text-center">No hay productos registrados</td>
        </tr>
      `;
      return;
    }

    data.forEach((prod) => {
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td>${prod.id}</td>
        <td>${prod.nombre}</td>
        <td>$${parseFloat(prod.precio).toFixed(2)}</td>
        <td>${prod.stock}</td>
        <td>
          <button class="btn btn-warning btn-sm me-1" onclick="cargarProducto(${prod.id})">Editar</button>
          <button class="btn btn-danger btn-sm" onclick="eliminarProducto(${prod.id})">Eliminar</button>
        </td>
      `;
      tablaProductos.appendChild(fila);
    });
  } catch (error) {
    Swal.fire("Error", "No se pudieron cargar los productos", "error");
  }
}

formProducto.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    id: productoId.value ? Number(productoId.value) : undefined,
    nombre: nombreInput.value.trim(),
    precio: Number(precioInput.value),
    stock: Number(stockInput.value)
  };

  const esEdicion = Boolean(productoId.value);
  const endpoint = esEdicion ? `${API_URL}/actualizar.php` : `${API_URL}/agregar.php`;
  const metodo = esEdicion ? "PUT" : "POST";

  try {
    const res = await fetch(endpoint, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const resultado = await res.json();

    if (!res.ok) {
      Swal.fire("Atención", resultado.error || "No se pudo guardar", "warning");
      return;
    }

    Swal.fire("Éxito", resultado.mensaje || "Guardado correctamente", "success");
    limpiarFormulario();
    obtenerProductos();
  } catch (error) {
    Swal.fire("Error", "Hubo un problema al comunicarse con la API", "error");
  }
});

async function cargarProducto(id) {
  try {
    const res = await fetch(`${API_URL}/selecciones.php?id=${id}`);
    const prod = await res.json();

    if (!prod || !prod.id) {
      Swal.fire("Error", "Producto no encontrado", "error");
      return;
    }

    productoId.value = prod.id;
    nombreInput.value = prod.nombre;
    precioInput.value = prod.precio;
    stockInput.value = prod.stock;

    tituloForm.textContent = `Editando producto #${prod.id}`;
    btnCancelar.classList.remove("d-none");
  } catch (error) {
    Swal.fire("Error", "No se pudo obtener el producto", "error");
  }
}

async function eliminarProducto(id) {
  const confirmacion = await Swal.fire({
    title: "¿Eliminar producto?",
    text: "Esta acción no se puede deshacer",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar"
  });

  if (!confirmacion.isConfirmed) return;

  try {
    const res = await fetch(`${API_URL}/eliminar.php`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    });

    const resultado = await res.json();

    if (!res.ok) {
      Swal.fire("Error", resultado.error || "No se pudo eliminar", "error");
      return;
    }

    Swal.fire("Eliminado", resultado.mensaje || "Producto eliminado", "success");
    obtenerProductos();
  } catch (error) {
    Swal.fire("Error", "Error al intentar eliminar", "error");
  }
}

btnCancelar.addEventListener("click", limpiarFormulario);

function limpiarFormulario() {
  productoId.value = "";
  formProducto.reset();
  tituloForm.textContent = "Agregar producto";
  btnCancelar.classList.add("d-none");
}