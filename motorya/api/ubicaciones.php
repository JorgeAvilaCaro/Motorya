<?php
session_start();
header('Content-Type: application/json');
require_once '../db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    if (!isset($_SESSION['user_rol']) || $_SESSION['user_rol'] !== 'Jefe de taller') {
        http_response_code(403);
        echo json_encode(["status" => "error", "message" => "No tienes permiso para modificar ubicaciones."]);
        exit;
    }
}

$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($method === 'GET') {
        $sql = "SELECT id_ubicacion, zona, pasillo, estanteria FROM UBICACION ORDER BY zona, pasillo, estanteria";
        $stmt = $pdo->query($sql);
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    if ($method === 'POST') {
        $data = json_decode(file_get_contents('php://input'), true);
        if (empty($data['zona']) || empty($data['pasillo']) || empty($data['estanteria'])) {
            echo json_encode(["status" => "error", "message" => "Todos los campos son obligatorios"]);
            exit;
        }
        $check = $pdo->prepare("SELECT id_ubicacion FROM UBICACION WHERE zona = ? AND pasillo = ? AND estanteria = ?");
        $check->execute([$data['zona'], $data['pasillo'], $data['estanteria']]);
        if ($check->fetch()) {
            echo json_encode(["status" => "error", "message" => "Esta ubicación ya existe"]);
            exit;
        }
        $stmt = $pdo->prepare("INSERT INTO UBICACION (zona, pasillo, estanteria) VALUES (?, ?, ?)");
        $stmt->execute([$data['zona'], $data['pasillo'], $data['estanteria']]);
        echo json_encode(["status" => "success", "message" => "Ubicación creada"]);
    }

    if ($method === 'DELETE') {
        $id = $_GET['id'];
        $checkRecambios = $pdo->prepare("SELECT COUNT(*) FROM RECAMBIO WHERE id_ubicacion = ?");
        $checkRecambios->execute([$id]);
        if ($checkRecambios->fetchColumn() > 0) {
            echo json_encode(["status" => "error", "message" => "No se puede eliminar: hay piezas aquí."]);
            exit;
        }
        $stmt = $pdo->prepare("DELETE FROM UBICACION WHERE id_ubicacion = ?");
        $stmt->execute([$id]);
        echo json_encode(["status" => "success", "message" => "Ubicación eliminada"]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>