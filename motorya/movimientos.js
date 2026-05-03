document.addEventListener('DOMContentLoaded', () => {
    // 1. Cargar datos del usuario logueado
    configurarHeader();
    
    // 2. Cargar los movimientos desde la API
    cargarHistorial();
});

function configurarHeader() {
    const nombreUser = localStorage.getItem('user_name') || 'Invitado';
    const rolUser = localStorage.getItem('user_rol') || '';
    
    const profileSpan = document.querySelector('.user-profile span');
    if (profileSpan) {
        profileSpan.innerText = `Hola, ${nombreUser} (${rolUser})`;
    }
}

async function cargarHistorial() {
    const tbody = document.getElementById('lista-movimientos');
    
    try {
        const respuesta = await fetch('api/movimientos.php');
        
        // Si la API devuelve un error de permisos (403), redirigimos
        if (respuesta.status === 403) {
            alert("Acceso denegado: Solo los Jefes de taller pueden ver esta sección.");
            window.location.href = 'index.html';
            return;
        }

        const movimientos = await respuesta.json();

        if (!movimientos || movimientos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No hay movimientos registrados.</td></tr>';
            return;
        }

        tbody.innerHTML = movimientos.map(m => `
            <tr>
                <td>${formatearFecha(m.fecha)}</td>
                <td><strong>${m.recambio_nombre}</strong></td>
                <td>
                    <span class="badge ${m.tipo.toLowerCase()}">
                        ${m.tipo}
                    </span>
                </td>
                <td>${m.cantidad} unidades</td>
                <td>ID: ${m.id_usuario}</td>
            </tr>
        `).join('');

    } catch (error) {
        console.error("Error cargando movimientos:", error);
        tbody.innerHTML = '<tr><td colspan="5" style="color:red; text-align:center;">Error al conectar con la base de datos.</td></tr>';
    }
}

function formatearFecha(fechaSQL) {
    const opciones = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
    };
    return new Date(fechaSQL).toLocaleDateString('es-ES', opciones);
}