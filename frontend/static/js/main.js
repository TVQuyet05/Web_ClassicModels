document.addEventListener('DOMContentLoaded', () => {
    // 1. Setup Tab Navigation
    setupTabs();

    // 2. Fetch Summary Data
    fetchSummaryStats();

    // 3. Init All Charts
    initCharts();

    // 4. Init Pivot Table
    initPivotData();

    // 5. Setup Search Form
    setupSearch();
});

// -- TAB NAVIGATION --
function setupTabs() {
    const navLinks = document.querySelectorAll('.nav-links li');
    const tabPanes = document.querySelectorAll('.tab-pane');

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.forEach(l => l.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));

            link.classList.add('active');
            const targetId = link.getAttribute('data-tab');
            document.getElementById(targetId).classList.add('active');
        });
    });
}

// -- SUMMARY STATS --
function fetchSummaryStats() {
    fetch("/stats/summary")
        .then(res => res.json())
        .then(data => {
            document.getElementById("sum-customers").innerText = data.total_customers.toLocaleString();
            document.getElementById("sum-products").innerText = data.total_products.toLocaleString();
            document.getElementById("sum-orders").innerText = data.total_orders.toLocaleString();
            document.getElementById("sum-revenue").innerText = "$" + data.total_revenue.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
        })
        .catch(err => console.error("Error fetching summary: ", err));
}

// -- CHARTS --
function initCharts() {
    // 1. Revenue by Customer (Top 10 - Bar Chart)
    fetch("/stats/customer")
        .then(res => res.json())
        .then(data => {
            new Chart(document.getElementById('customerChart'), {
                type: 'bar',
                data: {
                    labels: data.map(d => d.customer),
                    datasets: [{
                        label: 'Doanh thu ($)',
                        data: data.map(d => d.total),
                        backgroundColor: 'rgba(78, 115, 223, 0.7)',
                        borderColor: 'rgba(78, 115, 223, 1)',
                        borderWidth: 1,
                        borderRadius: 4
                    }]
                },
                options: { scales: { y: { beginAtZero: true } } }
            });
        });

    // 2. Revenue Over Time (Line Chart)
    fetch("/stats/time?group_by=month")
        .then(res => res.json())
        .then(data => {
            new Chart(document.getElementById('timeChart'), {
                type: 'line',
                data: {
                    labels: data.map(d => "Tháng " + d.period),
                    datasets: [{
                        label: 'Xu hướng Doanh thu ($)',
                        data: data.map(d => d.total),
                        fill: true,
                        backgroundColor: 'rgba(28, 200, 138, 0.1)',
                        borderColor: 'rgba(28, 200, 138, 1)',
                        tension: 0.3,
                        pointRadius: 4,
                        pointBackgroundColor: 'rgba(28, 200, 138, 1)'
                    }]
                }
            });
        });

    // 3. Revenue by Product (Top 10 - Pie or Horiz Bar Chart)
    fetch("/stats/product")
        .then(res => res.json())
        .then(data => {
            new Chart(document.getElementById('productChart'), {
                type: 'doughnut',
                data: {
                    labels: data.map(d => d.product.length > 20 ? d.product.substring(0, 20) + "..." : d.product),
                    datasets: [{
                        data: data.map(d => d.total),
                        backgroundColor: [
                            '#4e73df', '#1cc88a', '#36b9cc', '#f6c23e', '#e74a3b',
                            '#5a5c69', '#858796', '#fd7e14', '#6610f2', '#6f42c1'
                        ]
                    }]
                },
                options: { plugins: { legend: { position: 'right' } } }
            });
        });
}

// -- PIVOT TABLE --
function initPivotData() {
    fetch("/stats/pivot")
        .then(res => res.json())
        .then(data => {
            const thead = document.getElementById('pivot-head');
            const tbody = document.getElementById('pivot-body');
            
            thead.innerHTML = '';
            tbody.innerHTML = '';

            const months = new Set();
            for (let customer in data) {
                Object.keys(data[customer]).forEach(m => months.add(parseInt(m, 10)));
            }
            const sortedMonths = Array.from(months).sort((a,b) => a - b);
            
            let headHTML = '<th>Khách Hàng</th>';
            sortedMonths.forEach(m => headHTML += `<th class="text-center">Tháng ${m}</th>`);
            headHTML += '<th class="text-center">Tổng Cộng</th>';
            thead.innerHTML = headHTML;

            for (let customer in data) {
                let tr = document.createElement('tr');
                let rowHTML = `<td><strong>${customer}</strong></td>`;
                
                let rowTotal = 0;
                sortedMonths.forEach(m => {
                    const val = data[customer][m] || 0;
                    rowTotal += val;
                    rowHTML += `<td class="text-center">$${val.toLocaleString('en-US', {maximumFractionDigits: 0})}</td>`;
                });
                
                rowHTML += `<td class="text-center" style="color: #4e73df; font-weight: bold;">$${rowTotal.toLocaleString('en-US', {maximumFractionDigits: 0})}</td>`;
                
                tr.innerHTML = rowHTML;
                tbody.appendChild(tr);
            }
        });
}

// -- SEARCH FUNCTION --
function setupSearch() {
    document.getElementById('search-form').addEventListener('submit', (evt) => {
        evt.preventDefault();
        
        const customer = document.getElementById('customer_name').value;
        const fromD = document.getElementById('from_date').value;
        const toD = document.getElementById('to_date').value;

        let query = new URLSearchParams();
        if(customer) query.append('customer_name', customer);
        if(fromD) query.append('from_date', fromD);
        if(toD) query.append('to_date', toD);

        fetch("/orders?" + query.toString())
            .then(res => res.json())
            .then(data => {
                const tbody = document.getElementById('search-results-body');
                tbody.innerHTML = '';
                
                if (data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="3" class="text-center">Không tìm thấy đơn hàng nào phù hợp.</td></tr>';
                    return;
                }

                data.forEach(order => {
                    let statusColor = '#858796'; // default
                    if (order.status === 'Shipped') statusColor = '#1cc88a';
                    else if (order.status === 'Cancelled' || order.status === 'Disputed') statusColor = '#e74a3b';
                    else if (order.status === 'In Process' || order.status === 'Resolved') statusColor = '#f6c23e';

                    tbody.innerHTML += `
                        <tr>
                            <td><strong>#${order.orderNumber}</strong></td>
                            <td>${order.orderDate}</td>
                            <td><span style="background: ${statusColor}; color: white; padding: 4px 8px; border-radius: 12px; font-size: 12px;">${order.status}</span></td>
                        </tr>
                    `;
                });
            });
    });
}
