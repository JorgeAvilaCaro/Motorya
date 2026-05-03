document.getElementById('form-login').onsubmit = async (e) => {
    e.preventDefault();
    
    const errorDiv = document.getElementById('mensaje-error');
    const btn = document.querySelector('.btn-login');
    
    errorDiv.style.display = 'none';
    btn.innerText = "Cargando...";
    btn.disabled = true;

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('api/login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (data.status === 'success') {
            // Guardamos la sesión local
            localStorage.setItem('user_name', data.nombre);
            localStorage.setItem('user_rol', data.rol);
            
            // Redirigir
            window.location.href = 'index.html';
        } else {
            errorDiv.innerText = data.message;
            errorDiv.style.display = 'block';
            btn.innerText = "INICIAR SESIÓN";
            btn.disabled = false;
        }
    } catch (error) {
        errorDiv.innerText = "Error de conexión con el servidor.";
        errorDiv.style.display = 'block';
        btn.innerText = "INICIAR SESIÓN";
        btn.disabled = false;
    }
};