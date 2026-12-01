const API_URL = "/api4/api4.php";
let listaCache = [];

document.addEventListener("DOMContentLoaded", () => {
  listarProductos();

  document.getElementById("formProducto").addEventListener("submit", (e) => {
    e.preventDefault();
    guardarProducto();
  });

  document.getElementById("buscarProducto").addEventListener("input", (e) => {
    const filtro = e.target.value.trim().toLowerCase();
    const filtrados = listaCache.filter((p) =>
      p.nombre.toLowerCase().includes(filtro)
    );
    pintarTabla(filtrados);
  });
});

function listarProductos() {
  axios.get(`${API_URL}?accion=listar`)
    .then((res) => {
      listaCache = Array.isArray(res.data) ? res.data : [];
      pintarTabla(listaCache);
    })
    .catch(() => {
      Swal.fire("Error", "No se pudieron cargar los productos", "error");
    });
}

function pintarTabla(productos) {
  const tbody = document.getElementById("cuerpoTabla");
  tbody.innerHTML = "";

  if (productos.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center">No hay productos registrados</td>
      </tr>
    `;
    return;
  }

  productos.forEach((p) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.id}</td>
      <td></td>
      <td>$${parseFloat(p.precio).toFixed(2)}</td>
      <td>${p.stock}</td>
      <td>
        <button type="button" class="btn btn-warning btn-sm btn-editar">Editar</button>
        <button type="button" class="btn btn-danger btn-sm btn-eliminar">Eliminar</button>
      </td>
    `;
    tr.children[1].textContent = p.nombre;
    tr.querySelector(".btn-editar").addEventListener("click", () => {
      editarProducto(p.id, p.nombre, p.precio, p.stock);
    });
    tr.querySelector(".btn-eliminar").addEventListener("click", () => {
      eliminarProducto(p.id, p.nombre);
    });
    tbody.appendChild(tr);
  });
}

function guardarProducto() {
  const id = document.getElementById("idProducto").value;
  const nombre = document.getElementById("nombre").value.trim();
  const precio = Number(document.getElementById("precio").value);
  const stock = Number(document.getElementById("stock").value);

  if (!nombre || Number.isNaN(precio) || precio <= 0 || Number.isNaN(stock) || stock < 0) {
    Swal.fire("Campos inválidos", "Revisa nombre, precio mayor a 0 y stock igual o mayor a 0", "warning");
    return;
  }

  const accion = id ? "actualizar" : "insertar";

  axios.post(`${API_URL}?accion=${accion}`, { id, nombre, precio, stock })
    .then(() => {
      cancelarEdicion();
      listarProductos();
      Swal.fire(
        id ? "Actualizado" : "Guardado",
        id ? "El producto se actualizó correctamente" : "El producto se guardó correctamente",
        "success"
      );
    })
    .catch(() => {
      Swal.fire("Error", "No se pudo guardar el producto", "error");
    });
}

function editarProducto(id, nombre, precio, stock) {
  document.getElementById("idProducto").value = id;
  document.getElementById("nombre").value = nombre;
  document.getElementById("precio").value = precio;
  document.getElementById("stock").value = stock;

  document.getElementById("tituloForm").textContent = "Editar producto #" + id;
  document.getElementById("btnGuardar").textContent = "Actualizar";
  document.getElementById("btnCancelar").classList.remove("d-none");
}

function cancelarEdicion() {
  document.getElementById("formProducto").reset();
  document.getElementById("idProducto").value = "";
  document.getElementById("tituloForm").textContent = "Agregar producto";
  document.getElementById("btnGuardar").textContent = "Guardar";
  document.getElementById("btnCancelar").classList.add("d-none");
}

function eliminarProducto(id, nombre) {
  Swal.fire({
    title: "¿Eliminar producto?",
    text: `Se borrará "${nombre}"`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar"
  }).then((result) => {
    if (!result.isConfirmed) return;

    axios.post(`${API_URL}?accion=eliminar`, { id })
      .then(() => {
        listarProductos();
        Swal.fire("Eliminado", "El producto fue eliminado", "success");
      })
      .catch(() => {
        Swal.fire("Error", "No se pudo eliminar el producto", "error");
      });
  });
}