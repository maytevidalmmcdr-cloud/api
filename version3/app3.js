const API_URL = "/api3/api3.php";

document.addEventListener("DOMContentLoaded", () => {
    listarProductos();

    document.getElementById("formProducto").addEventListener("submit", (e) => {
        e.preventDefault();
        guardarProducto();
    });
});

function listarProductos() {
    axios.get(`${API_URL}?accion=listar`)
        .then(res => {
            const productos = res.data;
            const tbody = document.getElementById("cuerpoTabla");
            tbody.innerHTML = "";

            if (!Array.isArray(productos) || productos.length === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="5" class="text-center">No hay productos registrados</td>
                    </tr>
                `;
                return;
            }

            productos.forEach(p => {
                tbody.innerHTML += `
                    <tr>
                        <td>${p.id}</td>
                        <td>${p.nombre}</td>
                        <td>$${parseFloat(p.precio).toFixed(2)}</td>
                        <td>${p.stock}</td>
                        <td>
                            <button class="btn btn-warning btn-sm" onclick="editarProducto(${p.id}, '${p.nombre}', ${p.precio}, ${p.stock})">Editar</button>
                            <button class="btn btn-danger btn-sm" onclick="eliminarProducto(${p.id})">Eliminar</button>
                        </td>
                    </tr>
                `;
            });
        })
        .catch(err => console.error("Error al listar:", err));
}

function guardarProducto() {
    const id     = document.getElementById("idProducto").value;
    const nombre = document.getElementById("nombre").value.trim();
    const precio = Number(document.getElementById("precio").value);
    const stock  = Number(document.getElementById("stock").value);

    const accion = id ? "actualizar" : "insertar";

    axios.post(`${API_URL}?accion=${accion}`, { id, nombre, precio, stock })
        .then(() => {
            cancelarEdicion();
            listarProductos();
        })
        .catch(err => console.error("Error al guardar:", err));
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

function eliminarProducto(id) {
    if (!confirm("¿Eliminar este producto?")) return;

    axios.post(`${API_URL}?accion=eliminar`, { id })
        .then(() => listarProductos())
        .catch(err => console.error("Error al eliminar:", err));
}