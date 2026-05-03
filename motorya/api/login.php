<?php
// Iniciamos la sesión para poder guardar los datos del usuario
session_start();
header('Content-Type: application/json');

// Requerimos la conexión a la base de datos
require_once '../db.php'; 

// Obtenemos los datos enviados desde el formulario (login.html)
$data = json_decode(file_get_contents('php://input'), true);
$email = $data['email'] ?? '';
$pass = $data['password'] ?? '';

try {
    /**
     * Consultamos la tabla 'usuario' (en singular) 
     * Hacemos un INNER JOIN con la tabla 'rol' usando id_rol
     */
    $sql = "SELECT u.*, r.nombre_rol 
            FROM usuario u 
            INNER JOIN rol r ON u.id_rol = r.id_rol 
            WHERE u.email = ?";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    /**
     * Verificación de seguridad:
     * 1. ¿Existe el usuario?
     * 2. ¿La contraseña coincide? (Soporta texto plano o encriptado con password_verify)
     */
    if ($user && ($pass == $user['password'] || password_verify($pass, $user['password']))) {
        
        // Guardamos los datos críticos en la SESIÓN del servidor
        $_SESSION['user_id'] = $user['id_usuario'];
        $_SESSION['user_nombre'] = $user['nombre'];
        $_SESSION['user_rol'] = $user['nombre_rol'];

        // Respondemos al frontend (JS) que todo ha ido bien
        echo json_encode([
            "status" => "success",
            "nombre" => $user['nombre'],
            "rol" => $user['nombre_rol']
        ]);
    } else {
        // Si fallan las credenciales
        echo json_encode([
            "status" => "error", 
            "message" => "El email o la contraseña no son correctos."
        ]);
    }

} catch (Exception $e) {
    // Si hay un error de conexión o SQL
    http_response_code(500);
    echo json_encode([
        "status" => "error", 
        "message" => "Error en el servidor: " . $e->getMessage()
    ]);
}
?>