document.addEventListener('DOMContentLoaded', () => {
    cargarUbicaciones();
});

async function cargarUbicaciones() {
    const tbody = document.getElementById('lista-ubicaciones');
    if (!tbody) return;

    try {
        const res = await fetch('api/ubicaciones.php');
        const data = await res.json();
        
        // Limpiamos la tabla antes de rellenar
        tbody.innerHTML = '';

        data.forEach(u => {
            // Creamos la fila
            const tr = document.createElement('tr');
            
            tr.innerHTML = `
                <td><strong>${u.zona}</strong></td>
                <td>${u.pasillo}</td>
                <td>${u.estanteria}</td>
                <td class="action-buttons">
                    <button class="btn-primary" onclick="verPiezas(${u.id_ubicacion}, '${u.zona}')">👁️ Ver Piezas</button>
                    <button class="btn-borrar" onclick="borrarUbi(${u.id_ubicacion})">🗑️ Eliminar</button>
                </td>
            `;
            tbody.appendChild(tr);
        });

    } catch (error) {
        console.error('Error:', error);
        tbody.innerHTML = '<tr><td colspan="4">Error al conectar con el servidor</td></tr>';
    }
}

// Esta función es la que abre el modal para ver qué hay dentro
async function verPiezas(id, nombreZona) {
    // Si usas el modal de piezas que tenías antes:
    const modal = document.getElementById('modalPiezas');
    const titulo = document.getElementById('titulo-modal');
    const lista = document.getElementById('lista-piezas-ubi');

    if(!modal) {
        alert("No se encuentra el modal en el HTML");
        return;
    }

    titulo.innerText = `Recambios en ${nombreZona}`;
    
    try {
        const res = await fetch(`api/recambios.php?id_ubicacion=${id}`);
        const piezas = await res.json();
        
        lista.innerHTML = piezas.length > 0 
            ? piezas.map(p => `
                <tr>
                    <td>${p.nombre}</td>
                    <td><span class="stock-badge">${p.cantidad}</span></td>
                    <td><button class="btn-primary" onclick="window.location.href='index.html'">Ir</button></td>
                </tr>
            `).join('')
            : '<tr><td colspan="3">Esta ubicación está vacía</td></tr>';

        modal.style.display = 'block';
    } catch (error) {
        alert("Error al cargar las piezas");
    }
}

function cerrarModal() {
    document.getElementById('modalPiezas').style.display = 'none';
}

async function borrarUbi(id) {
    if (!confirm("¿Seguro que quieres eliminar esta ubicación?")) return;

    try {
        const res = await fetch(`api/ubicaciones.php?id=${id}`, { method: 'DELETE' });
        const result = await res.json();

        if (result.status === 'success') {
            alert("Ubicación eliminada");
            cargarUbicaciones();
        } else {
            alert("Error: " + result.message);
        }
    } catch (error) {
        alert("Error al intentar eliminar");
    }
}