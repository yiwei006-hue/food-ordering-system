<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$table_id = isset($_GET['table_id']) ? intval($_GET['table_id']) : 0;
$table_number = isset($_GET['table_number']) ? trim($_GET['table_number']) : '';

$conn = getDBConnection();

if (!$conn) {
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed. Please check your database configuration.'
    ]);
    exit;
}

if ($table_id > 0) {
    // Get table by ID
    $stmt = $conn->prepare("SELECT id, table_number, status FROM tables WHERE id = ?");
    $stmt->bind_param("i", $table_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        $table = $result->fetch_assoc();
        $stmt->close();
        closeDBConnection($conn);
        echo json_encode([
            'success' => true,
            'table' => $table
        ]);
    } else {
        $stmt->close();
        closeDBConnection($conn);
        echo json_encode([
            'success' => false,
            'message' => 'Table not found'
        ]);
    }
} elseif (!empty($table_number)) {
    // Get table by table number (e.g. T01)
    $stmt = $conn->prepare("SELECT id, table_number, status FROM tables WHERE table_number = ?");
    $stmt->bind_param("s", $table_number);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $table = $result->fetch_assoc();
        $stmt->close();
        closeDBConnection($conn);
        echo json_encode([
            'success' => true,
            'table' => $table
        ]);
    } else {
        $stmt->close();
        closeDBConnection($conn);
        echo json_encode([
            'success' => false,
            'message' => 'Table not found'
        ]);
    }
} else {
    closeDBConnection($conn);
    echo json_encode([
        'success' => false,
        'message' => 'Table ID or table number is required'
    ]);
}
?>
