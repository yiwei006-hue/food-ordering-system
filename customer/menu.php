<?php
// QR code flow removed. Access menu with table_id, e.g. menu.php?table_id=1
$table_id = isset($_GET['table_id']) ? intval($_GET['table_id']) : 0;
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Menu - Food Ordering System</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <div class="container">
        <!-- Menu Section -->
        <div id="menu-section" class="section active">
            <div class="header">
                <h1>Menu</h1>
                <div class="table-info">
                    <span>Table: <strong id="table-number">-</strong></span>
                </div>
            </div>
            
            <div class="categories-tabs">
                <button class="tab-btn active" onclick="filterByCategory(null)">All</button>
            </div>
            
            <div id="menu-container" class="menu-container">
                <!-- Menu items will be loaded here -->
                <div class="loading">Loading menu...</div>
            </div>
            
            <div class="cart-summary">
                <div class="cart-items" id="cart-items">
                    <p class="empty-cart">Your cart is empty</p>
                </div>
                <div class="cart-total">
                    <strong>Total: RM <span id="cart-total">0.00</span></strong>
                </div>
                <button class="btn-primary" id="place-order-btn" onclick="placeOrder()" disabled>Place Order</button>
            </div>
        </div>

        <!-- Order Confirmation Section -->
        <div id="order-section" class="section">
            <div class="order-confirmation">
                <h1>Order Placed!</h1>
                <p>Your order number is:</p>
                <h2 id="order-number-display"></h2>
                <p>We'll notify you when your order is ready.</p>
                <button class="btn-primary" onclick="checkOrderStatus()">Check Order Status</button>
            </div>
        </div>

        <!-- Order Status Section -->
        <div id="status-section" class="section">
            <div class="order-status">
                <h1>Order Status</h1>
                <div id="order-status-content">
                    <!-- Order status will be loaded here -->
                </div>
                <button class="btn-secondary" onclick="backToMenu()">Back to Menu</button>
            </div>
        </div>
    </div>

    <script>
        // Pass PHP variables to JavaScript
        const TABLE_ID = <?php echo $table_id; ?>;
    </script>
    <script src="menu.js"></script>
</body>
</html>
