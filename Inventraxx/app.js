// --- MOCK DATABASE ---
const db = {
    products: [
        { id: 'PRD-001', name: 'Nexus VR Headset', category: 'Electronics', supplierId: 'SUP-01', price: 299.99, stock: 45 },
        { id: 'PRD-002', name: 'Quantum Mechanical Keyboard', category: 'Accessories', supplierId: 'SUP-02', price: 149.50, stock: 8 },
        { id: 'PRD-003', name: 'Aero Noise-Cancelling Pods', category: 'Audio', supplierId: 'SUP-03', price: 199.00, stock: 120 },
        { id: 'PRD-004', name: 'HoloDesk Display', category: 'Electronics', supplierId: 'SUP-01', price: 899.00, stock: 2 },
        { id: 'PRD-005', name: 'ErgoMesh Chair', category: 'Furniture', supplierId: 'SUP-04', price: 349.99, stock: 15 },
        { id: 'PRD-006', name: 'Neural Link Hub', category: 'Electronics', supplierId: 'SUP-01', price: 129.99, stock: 0 }
    ],
    suppliers: [
        { id: 'SUP-01', name: 'TechVision Inc.', contact: 'Sarah Connor', email: 'sarah@techvision.com', phone: '+1 555-0101', status: 'Active' },
        { id: 'SUP-02', name: 'KeyTronix', contact: 'John Smith', email: 'john@keytronix.co', phone: '+1 555-0102', status: 'Active' },
        { id: 'SUP-03', name: 'SonicWave', contact: 'Emma Stone', email: 'emma@sonicwave.net', phone: '+1 555-0103', status: 'Inactive' },
        { id: 'SUP-04', name: 'OfficeErgo', contact: 'Mike Ross', email: 'mike@officeergo.com', phone: '+1 555-0104', status: 'Active' }
    ],
    orders: [
        { id: 'ORD-1001', date: '2026-04-19', customer: 'Acme Corp', total: 1199.96, status: 'Completed' },
        { id: 'ORD-1002', date: '2026-04-20', customer: 'Stark Industries', total: 449.50, status: 'Processing' },
        { id: 'ORD-1003', date: '2026-04-20', customer: 'Global Dynamics', total: 899.00, status: 'Pending' }
    ]
};

// --- SPA ROUTING ---
const navItems = document.querySelectorAll('.nav-item');
const pages = document.querySelectorAll('.page');

navItems.forEach(item => {
    item.addEventListener('click', () => {
        // Update active nav
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');

        // Update active page
        const target = item.getAttribute('data-target');
        pages.forEach(page => {
            page.classList.remove('active');
            if (page.id === target) {
                page.classList.add('active');
            }
        });

        // Trigger specific enter animations or rerenders
        if(target === 'dashboard') updateDashboard();
    });
});

// --- UTILITIES ---
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function getStockStatusInfo(stock) {
    if (stock === 0) return { label: 'Out of Stock', class: 'status-out-stock' };
    if (stock < 10) return { label: 'Low Stock', class: 'status-low-stock' };
    return { label: 'In Stock', class: 'status-in-stock' };
}

// --- RENDER FUNCTIONS ---

function updateDashboard() {
    // 1. Total Products
    document.getElementById('stat-total-products').innerText = db.products.length;
    
    // 2. Low Stock Count
    const lowStockItems = db.products.filter(p => p.stock < 10);
    document.getElementById('stat-low-stock').innerText = lowStockItems.length;
    document.getElementById('nav-alert-count').innerText = lowStockItems.length;
    
    // 3. Total Revenue
    const revenue = db.orders.reduce((sum, order) => sum + order.total, 0);
    document.getElementById('stat-total-revenue').innerText = formatCurrency(revenue);
    
    // 4. Total Orders
    document.getElementById('stat-total-orders').innerText = db.orders.length;
}

function renderProductsTable(data = db.products) {
    const tbody = document.querySelector('#products-table tbody');
    tbody.innerHTML = '';
    
    data.forEach(product => {
        const tr = document.createElement('tr');
        const status = getStockStatusInfo(product.stock);
        
        tr.innerHTML = `
            <td><strong>${product.id}</strong></td>
            <td>${product.name}</td>
            <td><span style="color: var(--text-secondary)">${product.category}</span></td>
            <td>${formatCurrency(product.price)}</td>
            <td>${product.stock}</td>
            <td><span class="status-indicator ${status.class}">${status.label}</span></td>
            <td>
                <button class="icon-btn btn-sm text-blue edit-btn" data-id="${product.id}"><i class="ph ph-pencil-simple"></i></button>
                <button class="icon-btn btn-sm text-red delete-btn" data-id="${product.id}"><i class="ph ph-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // Attach events for Edit/Delete
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.getAttribute('data-id');
            openProductModal(id);
        });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            if(confirm("Are you sure you want to delete this product?")) {
                const id = e.currentTarget.getAttribute('data-id');
                db.products = db.products.filter(p => p.id !== id);
                renderAll();
            }
        });
    });
}

function renderAlerts() {
    const container = document.getElementById('alerts-container');
    container.innerHTML = '';
    
    const lowStockItems = db.products.filter(p => p.stock < 10);
    
    if (lowStockItems.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary)">Everything looks good! No low stock alerts.</p>';
        return;
    }

    lowStockItems.forEach(product => {
        const item = document.createElement('div');
        item.className = 'alert-item glass-card';
        const isOut = product.stock === 0;
        
        item.innerHTML = `
            <div class="alert-info">
                <div class="alert-icon"><i class="ph ${isOut ? 'ph-warning' : 'ph-warning-circle'}"></i></div>
                <div>
                    <h3 style="margin-bottom: 4px;">${product.name}</h3>
                    <p style="color: var(--text-secondary); font-size: 0.9rem;">
                        ${isOut ? 'CRITICAL: Currently completely out of stock.' : `WARNING: Only ${product.stock} units remaining.`}
                        Supplier: ${db.suppliers.find(s => s.id === product.supplierId)?.name || 'Unknown'}
                    </p>
                </div>
            </div>
            <button class="btn btn-outline btn-sm" onclick="alert('Sent restock email to supplier!')">Reorder</button>
        `;
        container.appendChild(item);
    });
}

function renderOrders() {
    const tbody = document.querySelector('#orders-table tbody');
    tbody.innerHTML = '';
    db.orders.forEach(order => {
        const isCompleted = order.status === 'Completed';
        const statusClass = isCompleted ? 'status-in-stock' : (order.status === 'Processing' ? 'status-low-stock' : 'status-out-stock');
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${order.id}</strong></td>
            <td>${order.date}</td>
            <td>${order.customer}</td>
            <td>${formatCurrency(order.total)}</td>
            <td><span class="status-indicator ${statusClass}">${order.status}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

function renderSuppliers() {
    const tbody = document.querySelector('#suppliers-table tbody');
    tbody.innerHTML = '';
    db.suppliers.forEach(supplier => {
        const isActive = supplier.status === 'Active';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${supplier.name}</strong></td>
            <td>${supplier.contact}</td>
            <td>${supplier.email}</td>
            <td>${supplier.phone}</td>
            <td><span class="status-indicator ${isActive ? 'status-in-stock' : 'status-out-stock'}">${supplier.status}</span></td>
        `;
        tbody.appendChild(tr);
    });
    
    // Populate supplier dropdown in forms
    const select = document.getElementById('form-product-supplier');
    if(select) {
        select.innerHTML = '<option value="">Select a supplier...</option>';
        db.suppliers.forEach(sup => {
            select.innerHTML += `<option value="${sup.id}">${sup.name}</option>`;
        });
    }
}

// --- CHARTS INIT ---
let revenueChartInstance = null;
let topProductsChartInstance = null;

function initCharts() {
    Chart.defaults.color = '#a0a4b8';
    Chart.defaults.font.family = "'Inter', sans-serif";

    // 1. Revenue Chart
    const revCtx = document.getElementById('revenueChart');
    if(revCtx) {
        revenueChartInstance = new Chart(revCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Revenue ($)',
                    data: [12000, 19000, 15000, 22000, 18000, 25000],
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#8b5cf6',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#8b5cf6'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true },
                    x: { grid: { display: false } }
                }
            }
        });
    }

    // 2. Top Products Chart
    const topCtx = document.getElementById('topProductsChart');
    if(topCtx) {
        topProductsChartInstance = new Chart(topCtx, {
            type: 'bar',
            data: {
                labels: ['Headset VR', 'Aero Pods', 'Keyboard', 'Ergo Chair'],
                datasets: [{
                    label: 'Units Sold',
                    data: [120, 95, 65, 45],
                    backgroundColor: [
                        'rgba(6, 182, 212, 0.8)',
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(139, 92, 246, 0.8)',
                        'rgba(239, 68, 68, 0.8)'
                    ],
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true },
                    x: { grid: { display: false } }
                }
            }
        });
    }
}

// --- CRUD & FORMS ---
const modal = document.getElementById('product-modal');
const productForm = document.getElementById('product-form');

function openProductModal(productId = null) {
    document.getElementById('product-form').reset();
    
    if (productId) {
        document.getElementById('modal-title').innerText = 'Edit Product';
        const product = db.products.find(p => p.id === productId);
        if(product) {
            document.getElementById('form-product-id').value = product.id;
            document.getElementById('form-product-name').value = product.name;
            document.getElementById('form-product-category').value = product.category;
            document.getElementById('form-product-supplier').value = product.supplierId;
            document.getElementById('form-product-price').value = product.price;
            document.getElementById('form-product-stock').value = product.stock;
        }
    } else {
        document.getElementById('modal-title').innerText = 'Add New Product';
        document.getElementById('form-product-id').value = '';
    }
    
    modal.classList.add('active');
}

function closeProductModal() {
    modal.classList.remove('active');
}

document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', closeProductModal);
});

document.getElementById('btn-add-product')?.addEventListener('click', () => openProductModal());

productForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const id = document.getElementById('form-product-id').value;
    const newProduct = {
        id: id ? id : `PRD-00${db.products.length + 1}`,
        name: document.getElementById('form-product-name').value,
        category: document.getElementById('form-product-category').value,
        supplierId: document.getElementById('form-product-supplier').value,
        price: parseFloat(document.getElementById('form-product-price').value),
        stock: parseInt(document.getElementById('form-product-stock').value)
    };

    if (id) {
        // Update
        const index = db.products.findIndex(p => p.id === id);
        if(index !== -1) db.products[index] = newProduct;
    } else {
        // Add
        db.products.push(newProduct);
    }
    
    closeProductModal();
    renderAll();
});

// --- FILTER & SEARCH ---
document.getElementById('product-search')?.addEventListener('input', (e) => {
    filterProducts();
});

document.getElementById('product-category-filter')?.addEventListener('change', (e) => {
    filterProducts();
});

function filterProducts() {
    const term = document.getElementById('product-search').value.toLowerCase();
    const category = document.getElementById('product-category-filter').value;
    
    const filtered = db.products.filter(p => {
        const matchesTerm = p.name.toLowerCase().includes(term) || p.id.toLowerCase().includes(term);
        const matchesCat = category === 'all' || p.category === category;
        return matchesTerm && matchesCat;
    });
    
    renderProductsTable(filtered);
}

// --- INIT ---
function renderAll() {
    updateDashboard();
    renderSuppliers(); // Required before products to map supplier names
    renderProductsTable();
    renderAlerts();
    renderOrders();
}

document.addEventListener('DOMContentLoaded', () => {
    renderAll();
    initCharts();
});
