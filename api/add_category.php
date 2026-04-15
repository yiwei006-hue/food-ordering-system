<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['name']) || empty(trim($data['name']))) {
    echo json_encode([
        'success' => false,
        'message' => 'Category name is required'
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

$name = trim($data['name']);
$description = isset($data['description']) ? trim($data['description']) : '';

// Check if category name already exists
$check_stmt = $conn->prepare("SELECT id FROM categories WHERE name = ?");
$check_stmt->bind_param("s", $name);
$check_stmt->execute();
$check_result = $check_stmt->get_result();

if ($check_result->num_rows > 0) {
    $check_stmt->close();
    closeDBConnection($conn);
    echo json_encode([
        'success' => false,
        'message' => 'Category name already exists'
    ]);
    exit;
}
$check_stmt->close();

$stmt = $conn->prepare("INSERT INTO categories (name, description) VALUES (?, ?)");

if (!$stmt) {
    closeDBConnection($conn);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $conn->error
    ]);
    exit;
}

$stmt->bind_param("ss", $name, $description);

if (!$stmt->execute()) {
    $error_message = $stmt->error;
    $stmt->close();
    closeDBConnection($conn);
    echo json_encode([
        'success' => false,
        'message' => 'Error adding category: ' . $error_message
    ]);
    exit;
}

if ($stmt->affected_rows > 0) {
    $category_id = $conn->insert_id;
    $stmt->close();
    closeDBConnection($conn);
    echo json_encode([
        'success' => true,
        'message' => 'Category added successfully',
        'category_id' => $category_id
    ]);
} else {
    $stmt->close();
    closeDBConnection($conn);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to add category. No rows affected.'
    ]);
}
?>
