<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['order_id']) || !isset($data['status'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Order ID and status are required'
    ]);
    exit;
}

$conn = getDBConnection();

if (!$conn) {
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed. Please check your database configuration and ensure the database exists.'
    ]);
    exit;
}

$order_id = intval($data['order_id']);
$status = $data['status'];

$allowed_statuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];

if (!in_array($status, $allowed_statuses)) {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid status'
    ]);
    exit;
}

$stmt = $conn->prepare("UPDATE orders SET status = ? WHERE id = ?");
$stmt->bind_param("si", $status, $order_id);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode([
        'success' => true,
        'message' => 'Order status updated successfully'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Order not found or status unchanged'
    ]);
}

$stmt->close();
closeDBConnection($conn);
?>
