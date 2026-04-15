<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['order_item_id']) || !isset($data['status'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Order item ID and status are required'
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

$order_item_id = intval($data['order_item_id']);
$status = $data['status'];

$allowed_statuses = ['pending', 'preparing', 'ready'];

if (!in_array($status, $allowed_statuses)) {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid status'
    ]);
    exit;
}

$stmt = $conn->prepare("UPDATE order_items SET status = ? WHERE id = ?");
$stmt->bind_param("si", $status, $order_item_id);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    // Check if all items are ready, then update order status
    $order_id_query = "SELECT order_id FROM order_items WHERE id = ?";
    $order_id_stmt = $conn->prepare($order_id_query);
    $order_id_stmt->bind_param("i", $order_item_id);
    $order_id_stmt->execute();
    $order_id_result = $order_id_stmt->get_result();
    
    if ($order_id_result->num_rows > 0) {
        $order_id_row = $order_id_result->fetch_assoc();
        $order_id = $order_id_row['order_id'];
        
        // Check all items status
        $check_stmt = $conn->prepare("SELECT COUNT(*) as total, SUM(CASE WHEN status = 'ready' THEN 1 ELSE 0 END) as ready_count FROM order_items WHERE order_id = ?");
        $check_stmt->bind_param("i", $order_id);
        $check_stmt->execute();
        $check_result = $check_stmt->get_result();
        $check_row = $check_result->fetch_assoc();
        
        if ($check_row['total'] == $check_row['ready_count']) {
            // All items ready, update order status
            $update_order_stmt = $conn->prepare("UPDATE orders SET status = 'ready' WHERE id = ?");
            $update_order_stmt->bind_param("i", $order_id);
            $update_order_stmt->execute();
            $update_order_stmt->close();
        }
        
        $check_stmt->close();
    }
    
    $order_id_stmt->close();
    
    echo json_encode([
        'success' => true,
        'message' => 'Order item status updated successfully'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Order item not found or status unchanged'
    ]);
}

$stmt->close();
closeDBConnection($conn);
?>
