<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['id']) || !isset($data['name']) || empty(trim($data['name']))) {
    echo json_encode([
        'success' => false,
        'message' => 'Category ID and name are required'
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
$name = trim($data['name']);
$description = isset($data['description']) ? trim($data['description']) : '';

// Check if category name already exists (excluding current category)
$check_stmt = $conn->prepare("SELECT id FROM categories WHERE name = ? AND id != ?");
$check_stmt->bind_param("si", $name, $id);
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

$stmt = $conn->prepare("UPDATE categories SET name = ?, description = ? WHERE id = ?");

if (!$stmt) {
    closeDBConnection($conn);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $conn->error
    ]);
    exit;
}

$stmt->bind_param("ssi", $name, $description);

if (!$stmt->execute()) {
    $error_message = $stmt->error;
    $stmt->close();
    closeDBConnection($conn);
    echo json_encode([
        'success' => false,
        'message' => 'Error updating category: ' . $error_message
    ]);
    exit;
}

if ($stmt->affected_rows > 0 || $stmt->errno == 0) {
    $stmt->close();
    closeDBConnection($conn);
    echo json_encode([
        'success' => true,
        'message' => 'Category updated successfully'
    ]);
} else {
    $stmt->close();
    closeDBConnection($conn);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to update category or category not found'
    ]);
}
?>
