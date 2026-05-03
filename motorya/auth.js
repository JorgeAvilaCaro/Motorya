document.addEventListener('DOMContentLoaded', () => {
    // Ejecutar la verificación al cargar cualquier página
    const usuario = verificarAcceso();
    
    // Si el usuario existe y es mecánico, aplicamos restricciones visuales
    if (usuario && usuario.rol === 'Mecánico') {
        aplicarRestriccionesMecanico();
    }
});

function verificarAcceso() {
    const nombre = localStorage.getItem('user_name');
    const rol = localStorage.getItem('user_rol');
    const actualPagina = window.location.pathname;

    // 1. Si no hay datos y no estamos en login.html, redirigir al login
    if (!nombre || !rol) {
        if (!actualPagina.includes('login.html')) {
            window.location.href = 'login.html';
        }
        return null;
    }

    // 2. Actualizar el nombre en el header
    const profileSpan = document.querySelector('.user-profile span');
    if (profileSpan) {
        profileSpan.innerText = `Hola, ${nombre}`;
        profileSpan.style.cursor = "pointer";
        profileSpan.title = "Cerrar sesión";
        
        // Agregar evento para cerrar sesión al hacer clic en el nombre
        profileSpan.onclick = () => {
            if (confirm('¿Deseas cerrar sesión?')) {
                cerrarSesion();
            }
        };
    }

    return { nombre, rol };
}

function aplicarRestriccionesMecanico() {
    // A. Ocultar botones de gestión (Añadir/Nueva Ubicación)
    // Buscamos por IDs y clases comunes
    const elementosAOcultar = [
        '#btn-abrir-formulario', 
        '#btn-nueva-ubicacion',
        '.btn-primary'
    ];
    
    elementosAOcultar.forEach(selector => {
        const el = document.querySelector(selector);
        if (el) el.style.display = 'none';
    });

    // B. Ocultar acceso a "Movimientos" en el menú lateral
    const enlacesNav = document.querySelectorAll('.nav-link');
    enlacesNav.forEach(link => {
        if (link.getAttribute('href') === 'movimientos.html') {
            link.parentElement.style.display = 'none';
        }
    });

    // C. Ocultar botones de Borrar y Editar en las tablas dinámicas
    const observer = new MutationObserver(() => {
        const botonesAccion = document.querySelectorAll('.btn-borrar, .btn-editar, .action-buttons');
        botonesAccion.forEach(btn => btn.remove());
    });

    observer.observe(document.body, { childList: true, subtree: true });
    
    // D. Si el mecánico intenta entrar a movimientos.html por URL, lo expulsamos
    if (window.location.pathname.includes('movimientos.html')) {
        window.location.href = 'index.html';
    }
}

function cerrarSesion() {
    // Limpiar toda la memoria local
    localStorage.clear();
    // Redirigir al login
    window.location.href = 'login.html';
}