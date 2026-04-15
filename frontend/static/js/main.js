document.addEventListener('DOMContentLoaded', () => {
    // 1. Init Charts
    initCharts();
    // 2. Init Pivot logic
    initPivotData();
    // 3. Setup event listeners
    setupEventListeners();
});

function initCharts() {
    // Fetch Revenue by customer
    fetch("/stats/customer")
        .then(res => res.json())
        .then(data => {
            const labels = data.map(d => d.customer);
            const values = data.map(d => d.total);
            
            new Chart(document.getElementById('customerChart'), {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Total Revenue ($)',
                        data: values,
                        backgroundColor: 'rgba(54, 162, 235, 0.5)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1
                    }]
                }
            });
        });

    // Fetch Revenue over time (monthly)
    fetch("/stats/time?group_by=month")
        .then(res => res.json())
        .then(data => {
            const labels = data.map(d => "Month " + d.period);
            const values = data.map(d => d.total);
            
            new Chart(document.getElementById('timeChart'), {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Revenue Trend ($)',
                        data: values,
                        fill: false,
                        borderColor: 'rgba(255, 99, 132, 1)',
                        tension: 0.1
                    }]
                }
            });
        });
}

function initPivotData() {
    fetch("/stats/pivot")
        .then(res => res.json())
        .then(data => {
            const thead = document.getElementById('pivot-head');
            const tbody = document.getElementById('pivot-body');
            
            thead.innerHTML = '';
            tbody.innerHTML = '';

            // Extract all unique months for columns
            const months = new Set();
            for (let customer in data) {
                Object.keys(data[customer]).forEach(m => months.add(parseInt(m, 10)));
            }
            const sortedMonths = Array.from(months).sort((a,b) => a - b);
            
            // Generate Head
            let headHTML = '<th>Customer</th>';
            sortedMonths.forEach(m => headHTML += `<th>Month ${m}</th>`);
            thead.innerHTML = headHTML;

            // Generate Body
            for (let customer in data) {
                let tr = document.createElement('tr');
                let rowHTML = `<td>${customer}</td>`;
                
                sortedMonths.forEach(m => {
                    const val = data[customer][m] || 0;
                    rowHTML += `<td>$${val.toLocaleString()}</td>`;
                });
                tr.innerHTML = rowHTML;
                tbody.appendChild(tr);
            }
        });
}

function setupEventListeners() {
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
                const tbody = document.querySelector('#search-results-table tbody');
                tbody.innerHTML = '';
                
                if (data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="3">No records found.</td></tr>';
                    return;
                }

                data.forEach(order => {
                    tbody.innerHTML += `
                        <tr>
                            <td>${order.orderNumber}</td>
                            <td>${order.orderDate}</td>
                            <td>${order.status}</td>
                        </tr>
                    `;
                });
            });
    });
}
