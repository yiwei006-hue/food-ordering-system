<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['id'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Menu item ID is required'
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

$id = intval($data['id']);

// Check if menu item is in any active orders
$check_stmt = $conn->prepare("SELECT COUNT(*) as count FROM order_items oi 
                              JOIN orders o ON oi.order_id = o.id 
                              WHERE oi.menu_item_id = ? AND o.status NOT IN ('completed', 'cancelled')");
$check_stmt->bind_param("i", $id);
$check_stmt->execute();
$result = $check_stmt->get_result();
$row = $result->fetch_assoc();
$check_stmt->close();

if ($row['count'] > 0) {
    echo json_encode([
        'success' => false,
        'message' => 'Cannot delete menu item that is in active orders. Please mark as unavailable instead.'
    ]);
    closeDBConnection($conn);
    exit;
}

$stmt = $conn->prepare("DELETE FROM menu_items WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode([
        'success' => true,
        'message' => 'Menu item deleted successfully'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Menu item not found'
    ]);
}

$stmt->close();
closeDBConnection($conn);
?>
