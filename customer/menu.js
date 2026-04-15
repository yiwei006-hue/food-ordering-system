let currentTable = null;
let menuData = [];
let cart = [];
let currentOrderId = null;
let currentOrderNumber = null;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    // QR code flow removed. Menu requires table_id.
    if (TABLE_ID > 0) {
        loadTableById(TABLE_ID);
    } else {
        alert('Please select a table first.');
        window.location.href = 'index.html';
    }
});

// Load Table by ID
async function loadTableById(tableId) {
    try {
        // We need to get table info - for now, we'll use a workaround
        // In a real scenario, you might want to create an API endpoint for this
        const response = await fetch(`../api/get_table.php?table_id=${tableId}`);
        const data = await response.json();
        
        if (data.success) {
            currentTable = data.table;
            document.getElementById('table-number').textContent = currentTable.table_number;
            loadMenu();
        } else {
            // If API doesn't support table_id, try to get from orders or create a minimal table object
            currentTable = { id: tableId, table_number: `T${tableId.toString().padStart(2, '0')}` };
            document.getElementById('table-number').textContent = currentTable.table_number;
            loadMenu();
        }
    } catch (error) {
        console.error('Error:', error);
        // Fallback: create minimal table object
        currentTable = { id: tableId, table_number: `T${tableId.toString().padStart(2, '0')}` };
        document.getElementById('table-number').textContent = currentTable.table_number;
        loadMenu();
    }
}

// Load Menu
async function loadMenu() {
    try {
        const response = await fetch('../api/get_menu.php');
        const data = await response.json();
        
        if (data.success) {
            menuData = data.menu;
            displayMenu();
            displayCategories();
        }
    } catch (error) {
        console.error('Error loading menu:', error);
        alert('Error loading menu. Please try again.');
    }
}

// Display Categories
function displayCategories() {
    const tabsContainer = document.querySelector('.categories-tabs');
    const allBtn = tabsContainer.querySelector('.tab-btn');
    tabsContainer.innerHTML = '';
    tabsContainer.appendChild(allBtn);
    
    menuData.forEach(category => {
        const btn = document.createElement('button');
        btn.className = 'tab-btn';
        btn.textContent = category.name;
        btn.onclick = () => filterByCategory(category.id);
        tabsContainer.appendChild(btn);
    });
}

// Filter by Category
function filterByCategory(categoryId) {
    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    displayMenu(categoryId);
}

// Display Menu
function displayMenu(categoryId = null) {
    const container = document.getElementById('menu-container');
    container.innerHTML = '';
    
    const categoriesToShow = categoryId 
        ? menuData.filter(cat => cat.id === categoryId)
        : menuData;
    
    categoriesToShow.forEach(category => {
        if (category.items && category.items.length > 0) {
            category.items.forEach(item => {
                const menuItem = document.createElement('div');
                menuItem.className = 'menu-item';
                
                const imageSrc = item.image_url ? (item.image_url.startsWith('http') ? item.image_url : '../' + item.image_url) : '';
                
                menuItem.innerHTML = `
                    ${imageSrc ? `<img src="${imageSrc}" alt="${item.name}" class="menu-item-image" onerror="this.style.display='none'">` : ''}
                    <h3>${item.name}</h3>
                    <p>${item.description || ''}</p>
                    <div class="price">RM ${item.price.toFixed(2)}</div>
                    <button class="add-btn" onclick="addToCart(${item.id}, '${item.name.replace(/'/g, "\\'")}', ${item.price})">Add to Cart</button>
                `;
                container.appendChild(menuItem);
            });
        }
    });
    
    if (container.innerHTML === '') {
        container.innerHTML = '<div class="loading">No items available in this category</div>';
    }
}

// Add to Cart
function addToCart(itemId, itemName, price) {
    const existingItem = cart.find(item => item.id === itemId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: itemId,
            name: itemName,
            price: price,
            quantity: 1
        });
    }
    
    updateCartDisplay();
}

// Remove from Cart
function removeFromCart(itemId) {
    const item = cart.find(item => item.id === itemId);
    if (item && item.quantity > 1) {
        item.quantity--;
    } else {
        cart = cart.filter(item => item.id !== itemId);
    }
    updateCartDisplay();
}

// Update Cart Display
function updateCartDisplay() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const placeOrderBtn = document.getElementById('place-order-btn');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        cartTotal.textContent = '0.00';
        placeOrderBtn.disabled = true;
    } else {
        cartItems.innerHTML = '';
        let total = 0;
        
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>RM ${item.price.toFixed(2)} each</p>
                </div>
                <div class="cart-item-controls">
                    <button onclick="removeFromCart(${item.id})">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="addToCart(${item.id}, '${item.name.replace(/'/g, "\\'")}', ${item.price})">+</button>
                </div>
                <div class="cart-item-price">RM ${itemTotal.toFixed(2)}</div>
            `;
            cartItems.appendChild(cartItem);
        });
        
        cartTotal.textContent = total.toFixed(2);
        placeOrderBtn.disabled = false;
    }
}

// Place Order
async function placeOrder() {
    if (!currentTable || cart.length === 0) {
        alert('Please add items to your cart');
        return;
    }
    
    const orderData = {
        table_id: currentTable.id,
        items: cart.map(item => ({
            menu_item_id: item.id,
            quantity: item.quantity
        }))
    };
    
    try {
        const response = await fetch('../api/create_order.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentOrderId = data.order_id;
            currentOrderNumber = data.order_number;
            document.getElementById('order-number-display').textContent = data.order_number;
            showSection('order-section');
            cart = [];
            updateCartDisplay();
        } else {
            alert('Error placing order: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error placing order. Please try again.');
    }
}

// Check Order Status
async function checkOrderStatus() {
    if (!currentOrderId) {
        alert('No order found');
        return;
    }
    
    try {
        const response = await fetch(`../api/get_orders.php?type=all`);
        const data = await response.json();
        
        if (data.success) {
            // PHP often returns id as string; normalize to numbers before comparing
            const order = data.orders.find(o => Number(o.id) === Number(currentOrderId));
            
            if (order) {
                displayOrderStatus(order);
                showSection('status-section');
            } else {
                alert('Order not found');
            }
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error checking order status. Please try again.');
    }
}

// Display Order Status
function displayOrderStatus(order) {
    const content = document.getElementById('order-status-content');
    
    let html = `
        <div class="status-item">
            <h3>Order #${order.order_number}</h3>
            <p><strong>Table:</strong> ${order.table_number}</p>
            <p><strong>Status:</strong> <span class="status-badge ${order.status}">${order.status.toUpperCase()}</span></p>
            <p><strong>Total:</strong> RM ${order.total_amount.toFixed(2)}</p>
            <p><strong>Payment:</strong> ${order.payment_status}</p>
        </div>
        <h3 style="margin-top: 30px; margin-bottom: 15px;">Items:</h3>
    `;
    
    order.items.forEach(item => {
        html += `
            <div class="status-item">
                <h3>${item.name}</h3>
                <p><strong>Quantity:</strong> ${item.quantity}</p>
                <p><strong>Price:</strong> RM ${item.price.toFixed(2)}</p>
                <p><strong>Status:</strong> <span class="status-badge ${item.status}">${item.status.toUpperCase()}</span></p>
            </div>
        `;
    });
    
    content.innerHTML = html;
}

// Back to Menu
function backToMenu() {
    showSection('menu-section');
    loadMenu();
}

// Show Section
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
}
