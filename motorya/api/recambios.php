<?php
session_start();
header('Content-Type: application/json');
require_once '../db.php';

// --- BLOQUE DE SEGURIDAD ---
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    if (!isset($_SESSION['user_rol']) || $_SESSION['user_rol'] !== 'Jefe de taller') {
        http_response_code(403);
        echo json_encode(["status" => "error", "message" => "Acceso denegado."]);
        exit;
    }
}

$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($method === 'GET') {
        if (isset($_GET['id_ubicacion'])) {
            $stmt = $pdo->prepare("SELECT id_recambio, nombre, cantidad FROM RECAMBIO WHERE id_ubicacion = ?");
            $stmt->execute([$_GET['id_ubicacion']]);
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        } else {
            $sql = "SELECT r.*, u.zona, u.pasillo, u.estanteria 
                    FROM RECAMBIO r 
                    INNER JOIN UBICACION u ON r.id_ubicacion = u.id_ubicacion
                    ORDER BY r.id_recambio DESC";
            $stmt = $pdo->query($sql);
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        }
    }

    if ($method === 'POST') {
        $data = json_decode(file_get_contents('php://input'), true);
        $stmtUbi = $pdo->prepare("SELECT id_ubicacion FROM UBICACION WHERE zona = ? AND pasillo = ? AND estanteria = ?");
        $stmtUbi->execute([$data['zona'], $data['pasillo'], $data['estanteria']]);
        $ubicacion = $stmtUbi->fetch(PDO::FETCH_ASSOC);

        if (!$ubicacion) {
            echo json_encode(["status" => "error", "message" => "Ubicación no encontrada"]);
            exit;
        }

        $id_ubicacion = $ubicacion['id_ubicacion'];
        $codigo_interno = "MOT-" . rand(1000, 9999);

        $pdo->beginTransaction();
        $sql = "INSERT INTO RECAMBIO (codigo_interno, nombre, marca, modelo, cantidad, id_ubicacion) VALUES (?, ?, ?, ?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$codigo_interno, $data['nombre'], $data['marca'], $data['modelo'], $data['cantidad'], $id_ubicacion]);
        
        $id_nuevo_recambio = $pdo->lastInsertId();
        $sqlMov = "INSERT INTO movimiento_stock (id_recambio, id_usuario, tipo, cantidad) VALUES (?, ?, 'Entrada', ?)";
        $stmtMov = $pdo->prepare($sqlMov);
        $stmtMov->execute([$id_nuevo_recambio, $_SESSION['user_id'], $data['cantidad']]); 

        $pdo->commit();
        echo json_encode(["status" => "success", "codigo" => $codigo_interno]);
    }

    if ($method === 'PUT') {
        $data = json_decode(file_get_contents('php://input'), true);
        $stmtActual = $pdo->prepare("SELECT cantidad FROM RECAMBIO WHERE id_recambio = ?");
        $stmtActual->execute([$data['id_recambio']]);
        $actual = $stmtActual->fetchColumn();

        $diferencia = $data['cantidad'] - $actual;
        $tipo = ($diferencia > 0) ? 'Entrada' : 'Salida';

        $pdo->beginTransaction();
        $sql = "UPDATE RECAMBIO SET cantidad = ? WHERE id_recambio = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$data['cantidad'], $data['id_recambio']]);

        if ($diferencia != 0) {
            $sqlMov = "INSERT INTO movimiento_stock (id_recambio, id_usuario, tipo, cantidad) VALUES (?, ?, ?, ?)";
            $stmtMov = $pdo->prepare($sqlMov);
            $stmtMov->execute([$data['id_recambio'], $_SESSION['user_id'], $tipo, abs($diferencia)]);
        }

        $pdo->commit();
        echo json_encode(["status" => "success"]);
    }

    if ($method === 'DELETE') {
        if (isset($_GET['id_recambio'])) {
            $stmt = $pdo->prepare("DELETE FROM RECAMBIO WHERE id_recambio = ?");
            $stmt->execute([$_GET['id_recambio']]);
            echo json_encode(["status" => "success"]);
        }
    }
} catch (Exception $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>