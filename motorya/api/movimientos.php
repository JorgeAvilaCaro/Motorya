<?php
session_start();
header('Content-Type: application/json');
require_once '../db.php';

if (!isset($_SESSION['user_rol']) || $_SESSION['user_rol'] !== 'Jefe de taller') {
    http_response_code(403);
    echo json_encode(["status" => "error", "message" => "Solo el Jefe puede ver el historial."]);
    exit;
}

try {
    $sql = "SELECT m.*, r.nombre as recambio_nombre 
            FROM movimiento_stock m 
            INNER JOIN RECAMBIO r ON m.id_recambio = r.id_recambio 
            ORDER BY m.fecha DESC";
    $stmt = $pdo->query($sql);
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>