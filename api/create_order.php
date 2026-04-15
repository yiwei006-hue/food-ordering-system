<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['table_id']) || !isset($data['items']) || empty($data['items'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Table ID and items are required'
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

$conn->autocommit(FALSE);

try {
    $table_id = intval($data['table_id']);
    $items = $data['items'];
    
    // Generate order number
    // Must fit into orders.order_number VARCHAR(20)
    // Format: ORD + ymdHis (12 chars) + 4 random digits = 19 chars
    $order_number = 'ORD' . date('ymdHis') . rand(1000, 9999);
    
    // Calculate total amount
    $total_amount = 0;
    foreach ($items as $item) {
        $menu_item_id = intval($item['menu_item_id']);
        $quantity = intval($item['quantity']);
        
        $stmt = $conn->prepare("SELECT price FROM menu_items WHERE id = ?");
        $stmt->bind_param("i", $menu_item_id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows > 0) {
            $menu_item = $result->fetch_assoc();
            $total_amount += floatval($menu_item['price']) * $quantity;
        }
        $stmt->close();
    }
    
    // Create order
    $stmt = $conn->prepare("INSERT INTO orders (table_id, order_number, total_amount, status) VALUES (?, ?, ?, 'pending')");
    $stmt->bind_param("isd", $table_id, $order_number, $total_amount);
    $stmt->execute();
    $order_id = $conn->insert_id;
    $stmt->close();
    
    // Create order items
    foreach ($items as $item) {
        $menu_item_id = intval($item['menu_item_id']);
        $quantity = intval($item['quantity']);
        
        $stmt = $conn->prepare("SELECT price FROM menu_items WHERE id = ?");
        $stmt->bind_param("i", $menu_item_id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows > 0) {
            $menu_item = $result->fetch_assoc();
            $price = floatval($menu_item['price']);
            
            $stmt2 = $conn->prepare("INSERT INTO order_items (order_id, menu_item_id, quantity, price, status) VALUES (?, ?, ?, ?, 'pending')");
            $stmt2->bind_param("iiid", $order_id, $menu_item_id, $quantity, $price);
            $stmt2->execute();
            $stmt2->close();
        }
        $stmt->close();
    }
    
    // Update table status
    $stmt = $conn->prepare("UPDATE tables SET status = 'occupied' WHERE id = ?");
    $stmt->bind_param("i", $table_id);
    $stmt->execute();
    $stmt->close();
    
    $conn->commit();
    
    echo json_encode([
        'success' => true,
        'message' => 'Order created successfully',
        'order_id' => $order_id,
        'order_number' => $order_number
    ]);
    
} catch (Exception $e) {
    $conn->rollback();
    echo json_encode([
        'success' => false,
        'message' => 'Error creating order: ' . $e->getMessage()
    ]);
}

closeDBConnection($conn);
?>
