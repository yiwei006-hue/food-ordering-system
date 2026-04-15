<?php
// Test database connection
require_once 'config/database.php';

echo "<h2>Database Connection Test</h2>";

try {
    $conn = getDBConnection();
    
    if ($conn) {
        echo "<p style='color: green;'>✓ Database connection successful!</p>";
        
        // Check if database exists
        $db_check = $conn->query("SELECT DATABASE()");
        if ($db_check) {
            $db_name = $db_check->fetch_array()[0];
            echo "<p>Current database: <strong>$db_name</strong></p>";
        }
        
        // Check if categories table exists
        $table_check = $conn->query("SHOW TABLES LIKE 'categories'");
        if ($table_check && $table_check->num_rows > 0) {
            echo "<p style='color: green;'>✓ Categories table exists</p>";
            
            // Check table structure
            $structure = $conn->query("DESCRIBE categories");
            if ($structure) {
                echo "<h3>Categories Table Structure:</h3>";
                echo "<table border='1' cellpadding='5'>";
                echo "<tr><th>Field</th><th>Type</th><th>Null</th><th>Key</th><th>Default</th></tr>";
                while ($row = $structure->fetch_assoc()) {
                    echo "<tr>";
                    echo "<td>" . $row['Field'] . "</td>";
                    echo "<td>" . $row['Type'] . "</td>";
                    echo "<td>" . $row['Null'] . "</td>";
                    echo "<td>" . $row['Key'] . "</td>";
                    echo "<td>" . $row['Default'] . "</td>";
                    echo "</tr>";
                }
                echo "</table>";
            }
            
            // Count existing categories
            $count = $conn->query("SELECT COUNT(*) as count FROM categories");
            if ($count) {
                $row = $count->fetch_assoc();
                echo "<p>Existing categories: <strong>" . $row['count'] . "</strong></p>";
            }
            
        } else {
            echo "<p style='color: red;'>✗ Categories table does not exist. Please import database.sql</p>";
        }
        
        // Test insert
        echo "<h3>Test Insert:</h3>";
        $test_name = "Test Category " . time();
        $test_stmt = $conn->prepare("INSERT INTO categories (name, description) VALUES (?, ?)");
        if ($test_stmt) {
            $test_desc = "This is a test category";
            $test_stmt->bind_param("ss", $test_name, $test_desc);
            
            if ($test_stmt->execute()) {
                $test_id = $conn->insert_id;
                echo "<p style='color: green;'>✓ Test insert successful! ID: $test_id</p>";
                
                // Delete test record
                $delete_stmt = $conn->prepare("DELETE FROM categories WHERE id = ?");
                $delete_stmt->bind_param("i", $test_id);
                $delete_stmt->execute();
                echo "<p style='color: green;'>✓ Test record deleted</p>";
            } else {
                echo "<p style='color: red;'>✗ Test insert failed: " . $test_stmt->error . "</p>";
            }
            $test_stmt->close();
        } else {
            echo "<p style='color: red;'>✗ Failed to prepare statement: " . $conn->error . "</p>";
        }
        
        closeDBConnection($conn);
        
    } else {
        echo "<p style='color: red;'>✗ Database connection failed!</p>";
    }
    
} catch (Exception $e) {
    echo "<p style='color: red;'>✗ Error: " . $e->getMessage() . "</p>";
}

echo "<hr>";
echo "<h3>Configuration:</h3>";
echo "<p>DB_HOST: " . DB_HOST . "</p>";
echo "<p>DB_USER: " . DB_USER . "</p>";
echo "<p>DB_NAME: " . DB_NAME . "</p>";
echo "<p>DB_PASS: " . (DB_PASS ? "***" : "(empty)") . "</p>";
?>
