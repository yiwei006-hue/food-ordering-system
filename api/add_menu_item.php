<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['category_id']) || !isset($data['name']) || !isset($data['price'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Category ID, name, and price are required'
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

$category_id = intval($data['category_id']);
$name = trim($data['name']);
$description = isset($data['description']) ? trim($data['description']) : '';
$price = floatval($data['price']);
$image_url = isset($data['image_url']) ? trim($data['image_url']) : '';
$is_available = isset($data['is_available']) ? (bool)$data['is_available'] : true;

if (empty($name) || $price < 0) {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid name or price'
    ]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO menu_items (category_id, name, description, price, image_url, is_available) VALUES (?, ?, ?, ?, ?, ?)");
$stmt->bind_param("issdsi", $category_id, $name, $description, $price, $image_url, $is_available);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode([
        'success' => true,
        'message' => 'Menu item added successfully',
        'item_id' => $conn->insert_id
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Failed to add menu item'
    ]);
}

$stmt->close();
closeDBConnection($conn);
?>
