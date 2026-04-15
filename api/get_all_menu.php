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
        'menu' => [],
        'categories' => []
    ]);
    exit;
}

// Get all categories with all menu items (including unavailable)
$query = "SELECT c.id as category_id, c.name as category_name, c.description as category_description,
          m.id as item_id, m.name as item_name, m.description as item_description, 
          m.price, m.image_url, m.is_available
          FROM categories c
          LEFT JOIN menu_items m ON c.id = m.category_id
          ORDER BY c.id, m.id";

$result = $conn->query($query);

$menu = [];
$currentCategory = null;

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $categoryId = $row['category_id'];
        
        if (!isset($menu[$categoryId])) {
            $menu[$categoryId] = [
                'id' => $categoryId,
                'name' => $row['category_name'],
                'description' => $row['category_description'],
                'items' => []
            ];
        }
        
        if ($row['item_id']) {
            $menu[$categoryId]['items'][] = [
                'id' => $row['item_id'],
                'name' => $row['item_name'],
                'description' => $row['item_description'],
                'price' => floatval($row['price']),
                'image_url' => $row['image_url'],
                'is_available' => (bool)$row['is_available']
            ];
        }
    }
}

$menu = array_values($menu);

// Get all categories for dropdown
$categories_query = "SELECT id, name FROM categories ORDER BY id";
$categories_result = $conn->query($categories_query);
$categories = [];

if ($categories_result && $categories_result->num_rows > 0) {
    while ($row = $categories_result->fetch_assoc()) {
        $categories[] = [
            'id' => $row['id'],
            'name' => $row['name']
        ];
    }
}

echo json_encode([
    'success' => true,
    'menu' => $menu,
    'categories' => $categories
]);

closeDBConnection($conn);
?>
