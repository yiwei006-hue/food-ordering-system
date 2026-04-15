<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!is_array($data)) {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request body (JSON expected)'
    ]);
    exit;
}

// Backward compatible: older frontends may only send order_id.
if (!isset($data['order_id'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Order ID is required'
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
$payment_method = isset($data['payment_method'])
    ? strtolower(trim($data['payment_method']))
    : 'cash';

$allowed_methods = ['cash', 'transfer', 'card'];
if (!in_array($payment_method, $allowed_methods, true)) {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid payment method'
    ]);
    exit;
}

$conn->autocommit(FALSE);

try {
    // Update payment status
    $stmt = $conn->prepare("UPDATE orders SET payment_status = 'paid', payment_method = ?, status = 'completed' WHERE id = ?");
    $stmt->bind_param("si", $payment_method, $order_id);
    $stmt->execute();
    $stmt->close();
    
    // Get table_id and update table status
    $table_stmt = $conn->prepare("SELECT table_id FROM orders WHERE id = ?");
    $table_stmt->bind_param("i", $order_id);
    $table_stmt->execute();
    $table_result = $table_stmt->get_result();
    
    if ($table_result->num_rows > 0) {
        $table_row = $table_result->fetch_assoc();
        $table_id = $table_row['table_id'];
        
        // Check if there are other active orders for this table
        $check_stmt = $conn->prepare("SELECT COUNT(*) as count FROM orders WHERE table_id = ? AND status != 'completed' AND status != 'cancelled'");
        $check_stmt->bind_param("i", $table_id);
        $check_stmt->execute();
        $check_result = $check_stmt->get_result();
        $check_row = $check_result->fetch_assoc();
        
        if ($check_row['count'] == 0) {
            // No other active orders, set table to available
            $update_table_stmt = $conn->prepare("UPDATE tables SET status = 'available' WHERE id = ?");
            $update_table_stmt->bind_param("i", $table_id);
            $update_table_stmt->execute();
            $update_table_stmt->close();
        }
        
        $check_stmt->close();
    }
    
    $table_stmt->close();
    
    $conn->commit();
    
    echo json_encode([
        'success' => true,
        'message' => 'Payment processed successfully'
    ]);
    
} catch (Exception $e) {
    $conn->rollback();
    echo json_encode([
        'success' => false,
        'message' => 'Error processing payment: ' . $e->getMessage()
    ]);
}

closeDBConnection($conn);
?>
