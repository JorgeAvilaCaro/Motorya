document.addEventListener('DOMContentLoaded', () => {
    cargarInventario();

    const modal = document.getElementById("modalRecambio");
    const btnAbrir = document.getElementById("btn-abrir-formulario");
    const btnCerrar = document.getElementById("btnCerrarModal");
    const btnCancelar = document.getElementById("btn-cancelar");
    const form = document.getElementById('form-nuevo-recambio');
    const buscador = document.getElementById('buscador');

    // Buscador en tiempo real
    if (buscador) {
        buscador.addEventListener('input', (e) => {
            const filtro = e.target.value.toLowerCase();
            const filas = document.querySelectorAll('#tabla-recambios tr');
            filas.forEach(fila => {
                const texto = fila.innerText.toLowerCase();
                fila.style.display = texto.includes(filtro) ? '' : 'none';
            });
        });
    }

    if (btnAbrir) btnAbrir.onclick = () => modal.style.display = "block";
    
    const cerrarModal = () => {
        modal.style.display = "none";
        form.reset();
    };

    if (btnCerrar) btnCerrar.onclick = cerrarModal;
    if (btnCancelar) btnCancelar.onclick = cerrarModal;

    // ENVIAR FORMULARIO AL SERVIDOR ---
    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();

            const formData = {
                nombre: document.getElementById('nombre').value,
                marca: document.getElementById('marca').value,
                modelo: document.getElementById('modelo').value,
                cantidad: document.getElementById('cantidad').value,
                zona: document.getElementById('zona').value,
                pasillo: document.getElementById('pasillo').value,
                estanteria: document.getElementById('estanteria').value
            };

            try {
                const response = await fetch('api/recambios.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                const res = await response.json();

                if (res.status === 'success') {
                    alert('¡Recambio guardado con éxito! Código: ' + res.codigo);
                    modal.style.display = "none";
                    form.reset();
                    cargarInventario(); // Esto hará que la nueva pieza aparezca en la tabla
                } else {
                    alert('Error del servidor: ' + res.message);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('No se pudo conectar con el servidor.');
            }
        };
    }
    // Gestión de clics fuera de los modales para cerrarlos
    window.onclick = (event) => {
        const modalDetalles = document.getElementById("modalDetalles");
        if (event.target == modal) {
            cerrarModal();
        }
        if (event.target == modalDetalles) {
            cerrarModalDetalles();
        }
    };

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
    
                const formData = {
                    nombre: document.getElementById('nombre').value,
                    marca: document.getElementById('marca').value,
                    modelo: document.getElementById('modelo').value,
                    cantidad: document.getElementById('cantidad').value,
                    zona: document.getElementById('sel-zona')?.value || '',
                    pasillo: document.getElementById('sel-pasillo')?.value || '',
                    estanteria: document.getElementById('sel-estanteria')?.value || ''
                };

            try {
                const response = await fetch('api/recambios.php', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(formData)
                });

                const resultado = await response.json();

                if (resultado.status === 'success') {
                    alert('✅ Guardado en la base de datos');
                    cerrarModal();
                    cargarInventario();
                } else {
                    alert('❌ Error: ' + resultado.message);
                }
            } catch (error) {
                console.error("Error:", error);
            }
        });
    }
});

let datosRecambios = []; // Variable global para guardar los datos

async function cargarInventario() {
    const tabla = document.getElementById('tabla-recambios');
    if (!tabla) return;

    try {
        const response = await fetch('api/recambios.php');
        datosRecambios = await response.json(); // Guardamos los datos aquí
        
        tabla.innerHTML = '';
        datosRecambios.forEach(item => {
            tabla.innerHTML += `
                <tr>
                    <td><strong>${item.codigo_interno}</strong></td>
                    <td>${item.nombre}</td>
                    <td>${item.marca}</td>
                    <td>${item.modelo}</td>
                    <td>${item.cantidad}</td>
                    <td>${item.zona} - ${item.pasillo} - ${item.estanteria}</td>
                    <td><button class="btn-primary" onclick="verDetalles(${item.id_recambio})">Ver</button></td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error al cargar inventario:', error);
    }
}

function verDetalles(id) {
    // Buscamos la pieza en nuestra variable global usando el ID
    const pieza = datosRecambios.find(p => p.id_recambio == id);
    
    if (!pieza) {
        console.error("No se encontró la pieza con ID:", id);
        return;
    }
    // Rellenamos el modal con los datos
    document.getElementById('det-codigo').innerText = pieza.codigo_interno;
    document.getElementById('det-nombre').innerText = pieza.nombre;
    document.getElementById('det-marca').innerText = pieza.marca;
    document.getElementById('det-modelo').innerText = pieza.modelo;
    document.getElementById('det-cantidad').innerText = pieza.cantidad;
    document.getElementById('det-ubicacion').innerText = `${pieza.zona} > ${pieza.pasillo} > ${pieza.estanteria}`;

    // Mostramos el modal
    document.getElementById('modalDetalles').style.display = "block";
}

function cerrarModalDetalles() {
    document.getElementById('modalDetalles').style.display = "none";
}

// Función para cerrar el modal de detalles 
function cerrarModalDetalles() {
    const modalInfo = document.getElementById("modalDetalles");
    if (modalInfo) {
        modalInfo.style.display = "none";
    }
}