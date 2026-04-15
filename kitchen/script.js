let orders = [];
let refreshInterval = null;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadOrders();
    // Auto refresh every 3 seconds
    refreshInterval = setInterval(loadOrders, 3000);
});

// Load Orders
async function loadOrders() {
    try {
        const response = await fetch('../api/get_orders.php?type=kitchen');
        const data = await response.json();
        
        if (data.success) {
            orders = data.orders;
            displayOrders();
        } else {
            console.error('Error loading orders:', data.message);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// Display Orders
function displayOrders() {
    const pendingContainer = document.getElementById('pending-orders');
    const preparingContainer = document.getElementById('preparing-orders');
    const readyContainer = document.getElementById('ready-orders');
    
    // Clear containers
    pendingContainer.innerHTML = '';
    preparingContainer.innerHTML = '';
    readyContainer.innerHTML = '';
    
    // Group orders by status
    const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'confirmed');
    const preparingOrders = orders.filter(o => o.status === 'preparing');
    const readyOrders = orders.filter(o => o.status === 'ready');
    
    // Display pending orders
    if (pendingOrders.length === 0) {
        pendingContainer.innerHTML = '<div class="empty-state">No pending orders</div>';
    } else {
        pendingOrders.forEach(order => {
            pendingContainer.appendChild(createOrderCard(order));
        });
    }
    
    // Display preparing orders
    if (preparingOrders.length === 0) {
        preparingContainer.innerHTML = '<div class="empty-state">No orders being prepared</div>';
    } else {
        preparingOrders.forEach(order => {
            preparingContainer.appendChild(createOrderCard(order));
        });
    }
    
    // Display ready orders
    if (readyOrders.length === 0) {
        readyContainer.innerHTML = '<div class="empty-state">No ready orders</div>';
    } else {
        readyOrders.forEach(order => {
            readyContainer.appendChild(createOrderCard(order));
        });
    }
}

// Create Order Card
function createOrderCard(order) {
    const card = document.createElement('div');
    card.className = `order-card ${order.status}`;
    
    const itemsList = order.items.map(item => {
        const itemStatus = item.status;
        return `
            <div class="order-item ${itemStatus}">
                <div class="order-item-header">
                    <span class="item-name">${item.name}</span>
                    <span class="item-quantity">x${item.quantity}</span>
                </div>
                <div class="item-status ${itemStatus}">${itemStatus.toUpperCase()}</div>
                ${itemStatus !== 'ready' ? `
                    <div class="item-actions">
                        ${itemStatus === 'pending' ? `
                            <button class="btn btn-start" onclick="updateItemStatus(${item.id}, 'preparing', ${order.id})">Start</button>
                        ` : ''}
                        ${itemStatus === 'preparing' ? `
                            <button class="btn btn-ready" onclick="updateItemStatus(${item.id}, 'ready', ${order.id})">Mark Ready</button>
                        ` : ''}
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
    
    const orderActions = getOrderActions(order);
    
    card.innerHTML = `
        <div class="order-header">
            <div class="order-number">${order.order_number}</div>
            <div class="table-info">Table ${order.table_number}</div>
        </div>
        <div class="order-time">${formatDateTime(order.created_at)}</div>
        <div class="order-items">
            ${itemsList}
        </div>
        <div class="order-total">Total: RM ${order.total_amount.toFixed(2)}</div>
        ${orderActions ? `<div class="order-actions">${orderActions}</div>` : ''}
    `;
    
    return card;
}

// Get Order Actions
function getOrderActions(order) {
    let actions = '';
    
    if (order.status === 'pending' || order.status === 'confirmed') {
        actions = `<button class="btn-order btn-order-confirm" onclick="updateOrderStatus(${order.id}, 'preparing')">Start Preparing</button>`;
    } else if (order.status === 'preparing') {
        // Check if all items are ready
        const allReady = order.items.every(item => item.status === 'ready');
        if (allReady) {
            actions = `<button class="btn-order btn-order-ready" onclick="updateOrderStatus(${order.id}, 'ready')">Mark Order Ready</button>`;
        }
    }
    
    return actions;
}

// Update Item Status
async function updateItemStatus(itemId, status, orderId) {
    try {
        const response = await fetch('../api/update_order_item_status.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                order_item_id: itemId,
                status: status
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadOrders();
        } else {
            alert('Error updating item status: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error updating item status. Please try again.');
    }
}

// Update Order Status
async function updateOrderStatus(orderId, status) {
    if (!confirm(`Are you sure you want to change order status to ${status}?`)) {
        return;
    }
    
    try {
        const response = await fetch('../api/update_order_status.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                order_id: orderId,
                status: status
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadOrders();
        } else {
            alert('Error updating order status: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error updating order status. Please try again.');
    }
}

// Format DateTime
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}
