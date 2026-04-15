<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$conn = getDBConnection();

if (!$conn) {
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed. Please check your database configuration.',
        'orders' => []
    ]);
    exit;
}

$status = isset($_GET['status']) ? $_GET['status'] : '';
$type = isset($_GET['type']) ? $_GET['type'] : 'all'; // all, counter, kitchen

$query = "SELECT o.id, o.order_number, o.table_id, t.table_number, o.status, 
          o.total_amount, o.payment_status, o.payment_method, o.created_at, o.updated_at
          FROM orders o
          JOIN tables t ON o.table_id = t.id
          WHERE 1=1";

if ($type === 'counter') {
    // Counter sees all orders except cancelled
    if ($status) {
        $query .= " AND o.status = ?";
    }
    $query .= " AND o.status != 'cancelled'";
} elseif ($type === 'kitchen') {
    // Kitchen sees pending, confirmed, and preparing orders
    $query .= " AND o.status IN ('pending', 'confirmed', 'preparing')";
} else {
    if ($status) {
        $query .= " AND o.status = ?";
    }
}

$query .= " ORDER BY o.created_at DESC LIMIT 50";

$stmt = null;
if ($status && $type === 'all') {
    $stmt = $conn->prepare($query);
    $stmt->bind_param("s", $status);
    $stmt->execute();
    $result = $stmt->get_result();
} else {
    $result = $conn->query($query);
}

$orders = [];

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $order_id = $row['id'];
        
        // Get order items
        $items_query = "SELECT oi.id, oi.menu_item_id, oi.quantity, oi.price, oi.status,
                        m.name as item_name, m.description as item_description
                        FROM order_items oi
                        JOIN menu_items m ON oi.menu_item_id = m.id
                        WHERE oi.order_id = ?";
        $items_stmt = $conn->prepare($items_query);
        $items_stmt->bind_param("i", $order_id);
        $items_stmt->execute();
        $items_result = $items_stmt->get_result();
        
        $items = [];
        while ($item_row = $items_result->fetch_assoc()) {
            $items[] = [
                'id' => $item_row['id'],
                'menu_item_id' => $item_row['menu_item_id'],
                'name' => $item_row['item_name'],
                'description' => $item_row['item_description'],
                'quantity' => intval($item_row['quantity']),
                'price' => floatval($item_row['price']),
                'status' => $item_row['status']
            ];
        }
        $items_stmt->close();
        
        $orders[] = [
            'id' => intval($row['id']),
            'order_number' => $row['order_number'],
            'table_id' => intval($row['table_id']),
            'table_number' => $row['table_number'],
            'status' => $row['status'],
            'total_amount' => floatval($row['total_amount']),
            'payment_status' => $row['payment_status'],
            'payment_method' => $row['payment_method'],
            'created_at' => $row['created_at'],
            'updated_at' => $row['updated_at'],
            'items' => $items
        ];
    }
}

if ($stmt) {
    $stmt->close();
}

echo json_encode([
    'success' => true,
    'orders' => $orders
]);

closeDBConnection($conn);
?>
