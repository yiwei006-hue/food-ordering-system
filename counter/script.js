let orders = [];
let menuData = [];
let categories = [];
let refreshInterval = null;
let currentTab = 'orders';
let lastSalesReport = null;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadOrders();
    loadMenu();
    initSalesReportDates();
    // Auto refresh orders every 5 seconds
    refreshInterval = setInterval(() => {
        if (currentTab === 'orders') {
            loadOrders();
        }
    }, 5000);
});

// Switch Tab
function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    const buttons = document.querySelectorAll('.tab-btn');
    if (tab === 'orders') {
        buttons[0].classList.add('active');
        document.getElementById('orders-tab').classList.add('active');
        loadOrders();
    } else if (tab === 'menu') {
        buttons[1].classList.add('active');
        document.getElementById('menu-tab').classList.add('active');
        loadMenu();
    } else if (tab === 'sales') {
        buttons[2].classList.add('active');
        document.getElementById('sales-tab').classList.add('active');
        loadSalesReport();
    }
}

// ========== SALES REPORT ==========
function initSalesReportDates() {
    const startEl = document.getElementById('sales-start-date');
    const endEl = document.getElementById('sales-end-date');
    if (!startEl || !endEl) return;

    const today = new Date();
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const start = new Date(end);
    start.setDate(start.getDate() - 6); // last 7 days

    endEl.value = toISODate(end);
    startEl.value = toISODate(start);
}

function setSalesRange(preset) {
    const startEl = document.getElementById('sales-start-date');
    const endEl = document.getElementById('sales-end-date');
    if (!startEl || !endEl) return;

    const today = new Date();
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    let start = new Date(end);

    if (preset === 'today') {
        // start = end
    } else if (preset === '7d') {
        start.setDate(start.getDate() - 6);
    } else if (preset === 'month') {
        start = new Date(end.getFullYear(), end.getMonth(), 1);
    } else {
        return;
    }

    endEl.value = toISODate(end);
    startEl.value = toISODate(start);
    loadSalesReport();
}

function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function formatRM(amount) {
    const n = Number(amount || 0);
    return `RM ${n.toFixed(2)}`;
}

async function loadSalesReport() {
    const start = document.getElementById('sales-start-date')?.value || '';
    const end = document.getElementById('sales-end-date')?.value || '';

    if (!start || !end) {
        alert('Please select start and end date.');
        return;
    }

    try {
        const response = await fetch(`../api/get_sales_report.php?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`);
        const data = await response.json();

        if (!data.success) {
            alert('Error loading sales report: ' + (data.message || 'Unknown error'));
            return;
        }

        lastSalesReport = data;
        renderSalesSummary(data.summary);
        renderSalesDaily(data.daily);
        renderSalesTransactions(data.transactions);
        renderSalesCharts(data.daily || [], data.summary || {});
    } catch (error) {
        console.error('Error:', error);
        alert('Error loading sales report. Please try again.');
    }
}

function renderSalesSummary(summary) {
    const s = summary || {};
    const revenue = Number(s.revenue || 0);
    const ordersCount = Number(s.orders || 0);
    const avg = ordersCount > 0 ? revenue / ordersCount : 0;

    const setText = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    setText('sales-revenue', formatRM(revenue));
    setText('sales-orders', String(ordersCount));
    setText('sales-avg', formatRM(avg));
    setText('sales-cash', formatRM(s.cash || 0));
    setText('sales-transfer', formatRM(s.transfer || 0));
    setText('sales-card', formatRM(s.card || 0));
}

function renderSalesDaily(daily) {
    const body = document.getElementById('sales-daily-body');
    if (!body) return;
    const rows = Array.isArray(daily) ? daily : [];

    if (rows.length === 0) {
        body.innerHTML = `<tr><td colspan="6" class="sales-empty">No data.</td></tr>`;
        return;
    }

    body.innerHTML = rows.map(r => `
        <tr>
            <td>${r.date || '-'}</td>
            <td>${Number(r.orders || 0)}</td>
            <td>${formatRM(r.revenue || 0)}</td>
            <td>${formatRM(r.cash || 0)}</td>
            <td>${formatRM(r.transfer || 0)}</td>
            <td>${formatRM(r.card || 0)}</td>
        </tr>
    `).join('');
}

function renderSalesTransactions(transactions) {
    const body = document.getElementById('sales-tx-body');
    if (!body) return;
    const rows = Array.isArray(transactions) ? transactions : [];

    if (rows.length === 0) {
        body.innerHTML = `<tr><td colspan="5" class="sales-empty">No data.</td></tr>`;
        return;
    }

    body.innerHTML = rows.map(t => `
        <tr>
            <td>${formatSalesDateTime(t.time)}</td>
            <td>${t.order_number || '-'}</td>
            <td>${t.table_number || '-'}</td>
            <td><span class="method-badge method-${(t.payment_method || 'na').toString().toLowerCase()}">${(t.payment_method || '-').toString().toUpperCase()}</span></td>
            <td class="amount-cell">${formatRM(t.amount || 0)}</td>
        </tr>
    `).join('');
}

function formatSalesDateTime(dateString) {
    if (!dateString) return '-';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return String(dateString);
    return d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function renderSalesCharts(daily, summary) {
    renderRevenueTrendChart(Array.isArray(daily) ? daily : []);
    renderPaymentMixChart(summary || {});
}

function renderRevenueTrendChart(daily) {
    const canvas = document.getElementById('sales-revenue-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Sort ascending by date for chart
    const points = [...daily].sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const values = points.map(p => Number(p.revenue || 0));

    drawLineChart(ctx, canvas, {
        labels: points.map(p => (p.date || '').slice(5)), // MM-DD
        values,
        lineColor: '#2c3e50',
        fillColor: 'rgba(44,62,80,0.10)'
    });
}

function renderPaymentMixChart(summary) {
    const canvas = document.getElementById('sales-method-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cash = Number(summary.cash || 0);
    const transfer = Number(summary.transfer || 0);
    const card = Number(summary.card || 0);
    drawDonutChart(ctx, canvas, [
        { label: 'Cash', value: cash, color: '#17a2b8' },
        { label: 'Transfer', value: transfer, color: '#6f42c1' },
        { label: 'Card', value: card, color: '#28a745' }
    ]);
}

function clearCanvas(ctx, canvas) {
    const ratio = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width / ratio, canvas.height / ratio);
}

function setupHiDPICanvas(canvas) {
    const ratio = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const parentWidth = canvas.parentElement ? canvas.parentElement.clientWidth : 0;
    const attrHeight = parseInt(canvas.getAttribute('height') || '140', 10);

    // IMPORTANT:
    // - Never use canvas.width/height (drawing buffer) to determine layout size.
    // - Keep CSS size stable (prevents "zoom" effect on refresh).
    const cssWidth = Math.max(300, Math.floor(parentWidth || rect.width || 600));
    const cssHeight = Math.max(140, Math.floor(rect.height || attrHeight || 140));

    canvas.style.width = '100%';
    canvas.style.height = `${cssHeight}px`;

    canvas.width = Math.floor(cssWidth * ratio);
    canvas.height = Math.floor(cssHeight * ratio);
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { width: cssWidth, height: cssHeight };
}

function drawLineChart(ctx, canvas, opts) {
    const { width, height } = setupHiDPICanvas(canvas);
    clearCanvas(ctx, canvas);

    const padding = { l: 44, r: 16, t: 12, b: 28 };
    const w = width - padding.l - padding.r;
    const h = height - padding.t - padding.b;

    const values = opts.values || [];
    const maxVal = Math.max(1, ...values);
    const steps = 4;

    // Grid + Y labels
    ctx.font = '12px Segoe UI, Arial';
    ctx.fillStyle = '#666';
    ctx.strokeStyle = '#eee';
    ctx.lineWidth = 1;
    for (let i = 0; i <= steps; i++) {
        const y = padding.t + (h * i) / steps;
        ctx.beginPath();
        ctx.moveTo(padding.l, y);
        ctx.lineTo(padding.l + w, y);
        ctx.stroke();
        const v = maxVal * (1 - i / steps);
        ctx.fillText(v.toFixed(0), 8, y + 4);
    }

    if (values.length === 0) {
        ctx.fillStyle = '#777';
        ctx.fillText('No data', padding.l + 10, padding.t + 20);
        return;
    }

    // Line
    const xStep = values.length === 1 ? w : w / (values.length - 1);
    const pts = values.map((v, i) => {
        const x = padding.l + i * xStep;
        const y = padding.t + h - (v / maxVal) * h;
        return { x, y, v };
    });

    // Fill
    ctx.beginPath();
    ctx.moveTo(pts[0].x, padding.t + h);
    pts.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[pts.length - 1].x, padding.t + h);
    ctx.closePath();
    ctx.fillStyle = opts.fillColor || 'rgba(44,62,80,0.1)';
    ctx.fill();

    // Stroke
    ctx.beginPath();
    pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
    });
    ctx.strokeStyle = opts.lineColor || '#2c3e50';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Points
    ctx.fillStyle = opts.lineColor || '#2c3e50';
    pts.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
    });

    // X labels (sparse)
    const labels = opts.labels || [];
    ctx.fillStyle = '#666';
    const every = Math.ceil(labels.length / 6);
    labels.forEach((lab, i) => {
        if (i % every !== 0 && i !== labels.length - 1) return;
        const x = padding.l + i * xStep;
        ctx.fillText(String(lab), x - 12, padding.t + h + 20);
    });
}

function drawDonutChart(ctx, canvas, slices) {
    const { width, height } = setupHiDPICanvas(canvas);
    clearCanvas(ctx, canvas);

    const total = slices.reduce((sum, s) => sum + Number(s.value || 0), 0);
    if (total <= 0) {
        ctx.font = '14px Segoe UI, Arial';
        ctx.fillStyle = '#777';
        ctx.fillText('No data', 16, 24);
        return;
    }

    const cx = 90;
    const cy = Math.floor(height / 2);
    const rOuter = 58;
    const rInner = 34;
    let angle = -Math.PI / 2;

    slices.forEach(s => {
        const val = Number(s.value || 0);
        const a = (val / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, rOuter, angle, angle + a);
        ctx.closePath();
        ctx.fillStyle = s.color;
        ctx.fill();
        angle += a;
    });

    // Hole
    ctx.beginPath();
    ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();

    // Center text
    ctx.fillStyle = '#2c3e50';
    ctx.font = '700 12px Segoe UI, Arial';
    ctx.fillText('TOTAL', cx - 18, cy - 2);
    ctx.font = '800 13px Segoe UI, Arial';
    ctx.fillText(formatRM(total), cx - 30, cy + 16);

    // Legend
    const lx = 170;
    let ly = 26;
    ctx.font = '13px Segoe UI, Arial';
    slices.forEach(s => {
        const val = Number(s.value || 0);
        const pct = total > 0 ? (val / total) * 100 : 0;
        ctx.fillStyle = s.color;
        ctx.fillRect(lx, ly - 10, 10, 10);
        ctx.fillStyle = '#333';
        ctx.fillText(`${s.label}  ${pct.toFixed(0)}%  (${formatRM(val)})`, lx + 16, ly);
        ly += 22;
    });
}

function exportSalesCSV() {
    if (!lastSalesReport || !lastSalesReport.success) {
        alert('No sales report data to export.');
        return;
    }

    const start = document.getElementById('sales-start-date')?.value || '';
    const end = document.getElementById('sales-end-date')?.value || '';
    const lines = [];

    lines.push(['Sales Report', `${start} to ${end}`].join(','));
    lines.push('');

    // Summary
    const s = lastSalesReport.summary || {};
    lines.push('Summary');
    lines.push('Revenue,Orders,Avg/Cash,Transfer,Card');
    lines.push([
        Number(s.revenue || 0).toFixed(2),
        Number(s.orders || 0),
        Number(s.cash || 0).toFixed(2),
        Number(s.transfer || 0).toFixed(2),
        Number(s.card || 0).toFixed(2),
    ].join(','));
    lines.push('');

    // Daily
    lines.push('Daily');
    lines.push('Date,Orders,Revenue,Cash,Transfer,Card');
    (lastSalesReport.daily || []).forEach(r => {
        lines.push([
            csvEscape(r.date || ''),
            Number(r.orders || 0),
            Number(r.revenue || 0).toFixed(2),
            Number(r.cash || 0).toFixed(2),
            Number(r.transfer || 0).toFixed(2),
            Number(r.card || 0).toFixed(2),
        ].join(','));
    });
    lines.push('');

    // Transactions
    lines.push('Transactions');
    lines.push('Time,Order,Table,Method,Amount');
    (lastSalesReport.transactions || []).forEach(t => {
        lines.push([
            csvEscape(t.time || ''),
            csvEscape(t.order_number || ''),
            csvEscape(t.table_number || ''),
            csvEscape((t.payment_method || '').toString()),
            Number(t.amount || 0).toFixed(2),
        ].join(','));
    });

    const csv = '\uFEFF' + lines.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales_report_${start}_to_${end}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

function csvEscape(value) {
    const v = String(value ?? '');
    if (v.includes('"') || v.includes(',') || v.includes('\n') || v.includes('\r')) {
        return `"${v.replace(/"/g, '""')}"`;
    }
    return v;
}

// Load Orders
async function loadOrders() {
    const statusFilter = document.getElementById('status-filter').value;
    let url = '../api/get_orders.php?type=counter';
    
    if (statusFilter) {
        url += `&status=${statusFilter}`;
    }
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.success) {
            orders = data.orders;
            displayOrders();
        } else {
            console.error('Error loading orders:', data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('orders-container').innerHTML = 
            '<div class="loading">Error loading orders. Please try again.</div>';
    }
}

// Display Orders
function displayOrders() {
    const container = document.getElementById('orders-container');
    
    if (orders.length === 0) {
        container.innerHTML = '<div class="loading">No orders found</div>';
        return;
    }
    
    container.innerHTML = '';
    
    orders.forEach(order => {
        const orderCard = document.createElement('div');
        orderCard.className = 'order-card';
        orderCard.onclick = () => showOrderDetail(order);
        
        const itemsList = order.items.map(item => 
            `<div class="order-item">
                <span>${item.name} x${item.quantity}</span>
                <span>RM ${(item.price * item.quantity).toFixed(2)}</span>
            </div>`
        ).join('');
        
        orderCard.innerHTML = `
            <div class="order-card-header">
                <div class="order-number">${order.order_number}</div>
                <span class="status-badge ${order.status}">${order.status.toUpperCase()}</span>
            </div>
            <div class="order-info">
                <p><strong>Table:</strong> ${order.table_number}</p>
                <p><strong>Time:</strong> ${formatDateTime(order.created_at)}</p>
                <span class="payment-badge ${order.payment_status}">${order.payment_status.toUpperCase()}</span>
            </div>
            <div class="order-items">
                <h4>Items (${order.items.length}):</h4>
                ${itemsList}
            </div>
            <div class="order-total">Total: RM ${order.total_amount.toFixed(2)}</div>
            <div class="order-actions" onclick="event.stopPropagation()">
                ${getActionButtons(order)}
            </div>
        `;
        
        container.appendChild(orderCard);
    });
}

// Get Action Buttons
function getActionButtons(order) {
    let buttons = '';
    
    if (order.status === 'pending') {
        buttons += `<button class="btn btn-confirm" onclick="updateOrderStatus(${order.id}, 'confirmed')">Confirm</button>`;
        buttons += `<button class="btn btn-cancel" onclick="updateOrderStatus(${order.id}, 'cancelled')">Cancel</button>`;
    }
    
    if (order.status === 'confirmed') {
        buttons += `<button class="btn btn-preparing" onclick="updateOrderStatus(${order.id}, 'preparing')">Start Preparing</button>`;
    }
    
    if (order.status === 'preparing') {
        buttons += `<button class="btn btn-ready" onclick="updateOrderStatus(${order.id}, 'ready')">Mark Ready</button>`;
    }
    
    if (order.status === 'ready' && order.payment_status === 'unpaid') {
        buttons += `<button class="btn btn-pay" onclick="processPayment(${order.id})">Process Payment</button>`;
    }
    
    return buttons;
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

// Process Payment
async function processPayment(orderId) {
    // Open payment modal to choose method
    const hidden = document.getElementById('payment-order-id');
    const modal = document.getElementById('payment-modal');
    if (!hidden || !modal) {
        alert('Payment modal not available.');
        return;
    }
    hidden.value = orderId;
    modal.style.display = 'block';
}

function closePaymentModal() {
    const modal = document.getElementById('payment-modal');
    const hidden = document.getElementById('payment-order-id');
    if (modal) modal.style.display = 'none';
    if (hidden) hidden.value = '';
}

async function confirmPayment() {
    const orderId = parseInt(document.getElementById('payment-order-id')?.value || '0', 10);
    const method = (document.getElementById('payment-method')?.value || '').trim();

    if (!orderId || !method) {
        alert('Please select payment method.');
        return;
    }

    if (!confirm(`Confirm payment (${method}) for this order?`)) {
        return;
    }

    try {
        const response = await fetch('../api/process_payment.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                order_id: orderId,
                payment_method: method
            })
        });

        const data = await response.json();

        if (data.success) {
            alert('Payment processed successfully!');
            closePaymentModal();
            loadOrders();
        } else {
            alert('Error processing payment: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error processing payment. Please try again.');
    }
}

// Show Order Detail
function showOrderDetail(order) {
    const modal = document.getElementById('order-modal');
    const content = document.getElementById('order-detail-content');
    
    const itemsList = order.items.map(item => 
        `<div class="detail-item">
            <span class="detail-item-label">${item.name} x${item.quantity}</span>
            <span class="detail-item-value">RM ${(item.price * item.quantity).toFixed(2)}</span>
        </div>`
    ).join('');
    
    content.innerHTML = `
        <div class="detail-section">
            <h3>Order Information</h3>
            <div class="detail-item">
                <span class="detail-item-label">Order Number:</span>
                <span class="detail-item-value">${order.order_number}</span>
            </div>
            <div class="detail-item">
                <span class="detail-item-label">Table:</span>
                <span class="detail-item-value">${order.table_number}</span>
            </div>
            <div class="detail-item">
                <span class="detail-item-label">Status:</span>
                <span class="detail-item-value"><span class="status-badge ${order.status}">${order.status.toUpperCase()}</span></span>
            </div>
            <div class="detail-item">
                <span class="detail-item-label">Payment Status:</span>
                <span class="detail-item-value"><span class="payment-badge ${order.payment_status}">${order.payment_status.toUpperCase()}</span></span>
            </div>
            <div class="detail-item">
                <span class="detail-item-label">Payment Method:</span>
                <span class="detail-item-value">${order.payment_method ? String(order.payment_method).toUpperCase() : '-'}</span>
            </div>
            <div class="detail-item">
                <span class="detail-item-label">Created At:</span>
                <span class="detail-item-value">${formatDateTime(order.created_at)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-item-label">Updated At:</span>
                <span class="detail-item-value">${formatDateTime(order.updated_at)}</span>
            </div>
        </div>
        <div class="detail-section">
            <h3>Order Items</h3>
            ${itemsList}
        </div>
        <div class="detail-section">
            <div class="detail-item">
                <span class="detail-item-label" style="font-size: 1.2em;">Total Amount:</span>
                <span class="detail-item-value" style="font-size: 1.2em; color: #2c3e50;">RM ${order.total_amount.toFixed(2)}</span>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

// Close Modal
function closeModal() {
    document.getElementById('order-modal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('order-modal');
    if (event.target == modal) {
        closeModal();
    }
}

// Format DateTime
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ========== MENU MANAGEMENT FUNCTIONS ==========

// Load Menu
async function loadMenu() {
    try {
        const response = await fetch('../api/get_all_menu.php');
        const data = await response.json();
        
        if (data.success) {
            menuData = data.menu;
            categories = data.categories;
            displayMenu();
            populateCategoryDropdown();
        } else {
            console.error('Error loading menu:', data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('menu-management-container').innerHTML = 
            '<div class="loading">Error loading menu. Please try again.</div>';
    }
}

// Display Menu
function displayMenu() {
    const container = document.getElementById('menu-management-container');
    
    if (menuData.length === 0) {
        container.innerHTML = '<div class="loading">No menu items found. Add categories and items to get started.</div>';
        return;
    }
    
    container.innerHTML = '';
    
    menuData.forEach(category => {
        const categorySection = document.createElement('div');
        categorySection.className = 'category-section';
        
        const itemsList = category.items.map(item => {
            // Handle image path - support both uploaded images and external URLs
            let imageSrc = '';
            if (item.image_url && item.image_url.trim() !== '') {
                if (item.image_url.startsWith('http://') || item.image_url.startsWith('https://')) {
                    // External URL
                    imageSrc = item.image_url;
                } else if (item.image_url.startsWith('uploads/')) {
                    // Uploaded image - relative path
                    imageSrc = '../' + item.image_url;
                } else {
                    // Try as relative path
                    imageSrc = '../' + item.image_url;
                }
            }
            
            return `
            <div class="menu-item-card ${item.is_available ? '' : 'unavailable'}">
                ${imageSrc ? `<img src="${imageSrc}" alt="${item.name}" class="menu-item-image" onerror="this.style.display='none'; console.error('Failed to load image: ${imageSrc}');">` : '<div class="menu-item-image-placeholder">No Image</div>'}
                <div class="menu-item-header">
                    <div class="menu-item-name">${item.name}</div>
                    <div class="menu-item-price">RM ${item.price.toFixed(2)}</div>
                </div>
                <div class="menu-item-description">${item.description || 'No description'}</div>
                <div class="menu-item-status ${item.is_available ? 'available' : 'unavailable'}">
                    ${item.is_available ? 'Available' : 'Unavailable'}
                </div>
                <div class="menu-item-actions">
                    <button class="btn-edit" onclick="editMenuItem(${item.id}, ${item.category_id}, '${item.name.replace(/'/g, "\\'")}', '${(item.description || '').replace(/'/g, "\\'")}', ${item.price}, '${(item.image_url || '').replace(/'/g, "\\'")}', ${item.is_available})">Edit</button>
                    <button class="btn-delete" onclick="deleteMenuItem(${item.id}, '${item.name.replace(/'/g, "\\'")}')">Delete</button>
                </div>
            </div>
        `;
        }).join('');
        
        categorySection.innerHTML = `
            <div class="category-header">
                <div class="category-title">${category.name}</div>
                <div class="category-actions">
                    <button class="btn-edit" onclick="editCategory(${category.id}, '${category.name.replace(/'/g, "\\'")}', '${(category.description || '').replace(/'/g, "\\'")}')">Edit</button>
                    <button class="btn-delete" onclick="deleteCategory(${category.id}, '${category.name.replace(/'/g, "\\'")}')">Delete</button>
                </div>
            </div>
            <div class="menu-items-grid">
                ${itemsList || '<p style="color: #999; padding: 20px;">No items in this category</p>'}
            </div>
        `;
        
        container.appendChild(categorySection);
    });
}

// Populate Category Dropdown
function populateCategoryDropdown() {
    const dropdown = document.getElementById('item-category');
    dropdown.innerHTML = '<option value="">Select Category</option>';
    
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = cat.name;
        dropdown.appendChild(option);
    });
}

// Show Add Category Modal
function showAddCategoryModal() {
    document.getElementById('category-modal-title').textContent = 'Add Category';
    document.getElementById('category-form').reset();
    document.getElementById('category-id').value = '';
    document.getElementById('category-modal').style.display = 'block';
}

// Show Edit Category Modal
function editCategory(id, name, description) {
    document.getElementById('category-modal-title').textContent = 'Edit Category';
    document.getElementById('category-id').value = id;
    document.getElementById('category-name').value = name;
    document.getElementById('category-description').value = description;
    document.getElementById('category-modal').style.display = 'block';
}

// Save Category
async function saveCategory(event) {
    event.preventDefault();
    
    const id = document.getElementById('category-id').value;
    const name = document.getElementById('category-name').value.trim();
    const description = document.getElementById('category-description').value.trim();
    
    if (!name) {
        alert('Please enter a category name');
        return;
    }
    
    const url = id ? '../api/update_category.php' : '../api/add_category.php';
    const data = id 
        ? { id: parseInt(id), name, description }
        : { name, description };
    
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok: ' + response.status);
        }
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            closeCategoryModal();
            loadMenu();
        } else {
            alert('Error: ' + (result.message || 'Unknown error occurred'));
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error saving category: ' + error.message + '. Please check your database connection and try again.');
    }
}

// Delete Category
async function deleteCategory(id, name) {
    if (!confirm(`Are you sure you want to delete category "${name}"? This will also delete all items in this category.`)) {
        return;
    }
    
    try {
        const response = await fetch('../api/delete_category.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: parseInt(id) })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert(data.message);
            loadMenu();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error deleting category. Please try again.');
    }
}

// Close Category Modal
function closeCategoryModal() {
    document.getElementById('category-modal').style.display = 'none';
}

// Show Add Item Modal
function showAddItemModal() {
    document.getElementById('item-modal-title').textContent = 'Add Menu Item';
    document.getElementById('item-form').reset();
    document.getElementById('item-id').value = '';
    document.getElementById('item-available').checked = true;
    document.getElementById('image-preview').style.display = 'none';
    document.getElementById('item-image-file').value = '';
    document.getElementById('item-image-url').value = '';
    populateCategoryDropdown();
    document.getElementById('item-modal').style.display = 'block';
}

// Edit Menu Item
function editMenuItem(id, categoryId, name, description, price, imageUrl, isAvailable) {
    document.getElementById('item-modal-title').textContent = 'Edit Menu Item';
    document.getElementById('item-id').value = id;
    document.getElementById('item-category').value = categoryId;
    document.getElementById('item-name').value = name;
    document.getElementById('item-description').value = description;
    document.getElementById('item-price').value = price;
    document.getElementById('item-image-url').value = imageUrl || '';
    document.getElementById('item-available').checked = isAvailable;
    document.getElementById('item-image-file').value = '';
    populateCategoryDropdown();
    document.getElementById('item-category').value = categoryId;
    if (imageUrl && imageUrl.trim() !== '') {
        previewImage(imageUrl);
    } else {
        document.getElementById('image-preview').style.display = 'none';
    }
    document.getElementById('item-modal').style.display = 'block';
}

// Save Menu Item
async function saveMenuItem(event) {
    event.preventDefault();
    
    const id = document.getElementById('item-id').value;
    const categoryId = parseInt(document.getElementById('item-category').value);
    const name = document.getElementById('item-name').value.trim();
    const description = document.getElementById('item-description').value.trim();
    const price = parseFloat(document.getElementById('item-price').value);
    const imageUrl = document.getElementById('item-image-url').value.trim();
    const isAvailable = document.getElementById('item-available').checked;
    
    const url = id ? '../api/update_menu_item.php' : '../api/add_menu_item.php';
    const data = {
        category_id: categoryId,
        name,
        description,
        price,
        image_url: imageUrl,
        is_available: isAvailable
    };
    
    if (id) {
        data.id = parseInt(id);
    }
    
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            closeItemModal();
            // Reload menu to show the updated image
            loadMenu();
        } else {
            alert('Error: ' + result.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error saving menu item. Please try again.');
    }
}

// Delete Menu Item
async function deleteMenuItem(id, name) {
    if (!confirm(`Are you sure you want to delete menu item "${name}"?`)) {
        return;
    }
    
    try {
        const response = await fetch('../api/delete_menu_item.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: parseInt(id) })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert(data.message);
            loadMenu();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error deleting menu item. Please try again.');
    }
}

// Handle Image Upload
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) {
        return;
    }
    
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
        alert('Invalid file type. Please select an image file (JPG, PNG, GIF, or WebP).');
        event.target.value = '';
        return;
    }
    
    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('File size too large. Maximum size is 5MB.');
        event.target.value = '';
        return;
    }
    
    // Show preview
    const reader = new FileReader();
    reader.onload = function(e) {
        const previewDiv = document.getElementById('image-preview');
        const previewImg = document.getElementById('preview-img');
        previewImg.src = e.target.result;
        previewDiv.style.display = 'block';
    };
    reader.readAsDataURL(file);
    
    // Upload file
    uploadImage(file);
}

// Upload Image to Server
async function uploadImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    
    try {
        const response = await fetch('../api/upload_image.php', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            document.getElementById('item-image-url').value = result.image_path;
            console.log('Image uploaded successfully:', result.image_path);
        } else {
            alert('Error uploading image: ' + result.message);
            document.getElementById('item-image-file').value = '';
            document.getElementById('image-preview').style.display = 'none';
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error uploading image. Please try again.');
        document.getElementById('item-image-file').value = '';
        document.getElementById('image-preview').style.display = 'none';
    }
}

// Remove Image
function removeImage() {
    document.getElementById('item-image-file').value = '';
    document.getElementById('item-image-url').value = '';
    document.getElementById('image-preview').style.display = 'none';
}

// Preview Image (for existing images)
function previewImage(url) {
    const previewDiv = document.getElementById('image-preview');
    const previewImg = document.getElementById('preview-img');
    
    if (url && url.trim() !== '') {
        // Handle both relative paths and absolute URLs
        if (url.startsWith('http://') || url.startsWith('https://')) {
            previewImg.src = url;
        } else {
            previewImg.src = '../' + url;
        }
        previewDiv.style.display = 'block';
        previewImg.onerror = function() {
            previewDiv.style.display = 'none';
        };
    } else {
        previewDiv.style.display = 'none';
    }
}

// Close Item Modal
function closeItemModal() {
    document.getElementById('item-modal').style.display = 'none';
    document.getElementById('image-preview').style.display = 'none';
    document.getElementById('item-image-file').value = '';
}

// Close modals when clicking outside
window.onclick = function(event) {
    const orderModal = document.getElementById('order-modal');
    const categoryModal = document.getElementById('category-modal');
    const itemModal = document.getElementById('item-modal');
    const paymentModal = document.getElementById('payment-modal');
    
    if (event.target == orderModal) {
        closeModal();
    }
    if (event.target == categoryModal) {
        closeCategoryModal();
    }
    if (event.target == itemModal) {
        closeItemModal();
    }
    if (event.target == paymentModal) {
        closePaymentModal();
    }
}
