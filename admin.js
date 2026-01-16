// Admin Dashboard functionality

let currentUser = null;
let monthlyChart = null;
let salesChart = null;

document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    currentUser = checkAuth();
    if (!currentUser || currentUser.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }
    
    // Initialize dashboard
    initializeDashboard();
    
    // Setup navigation
    setupNavigation();
    
    // Setup mobile menu
    setupMobileMenu();
    
    // Initialize charts
    initializeCharts();
    
    // Load initial data
    loadDashboardData();
});

function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-page]');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            switchPage(page);
            
            // Update active state
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');
        });
    });
}

function switchPage(page) {
    // Hide all content areas
    const contentAreas = document.querySelectorAll('.content-area');
    contentAreas.forEach(area => area.style.display = 'none');
    
    // Show selected page
    switch(page) {
        case 'dashboard':
            document.getElementById('dashboardContent').style.display = 'block';
            loadDashboardData();
            break;
        case 'employees':
            document.getElementById('employeesContent').style.display = 'block';
            loadEmployeesData();
            break;
        case 'attendance':
            document.getElementById('attendanceContent').style.display = 'block';
            loadAllAttendanceData();
            break;
        default:
            document.getElementById('dashboardContent').style.display = 'block';
    }
}

function setupMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }
}

function initializeDashboard() {
    // Initialize date inputs with current date
    const today = getCurrentDate();
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    
    if (startDateInput) startDateInput.value = today;
    if (endDateInput) endDateInput.value = today;
}

function loadDashboardData() {
    const users = getUsers().filter(u => u.role === 'employee');
    const today = getCurrentDate();
    const todayRecords = getAttendanceByDate(today);
    
    // Update statistics
    document.getElementById('totalEmployees').textContent = users.length;
    
    const onTimeToday = todayRecords.filter(r => r.status === 'on-time').length;
    const lateToday = todayRecords.filter(r => r.status === 'late').length;
    
    document.getElementById('onTimeToday').textContent = onTimeToday;
    document.getElementById('lateToday').textContent = lateToday;
    
    // Calculate on-time percentage for the month
    const firstDay = getFirstDayOfMonth();
    const lastDay = getLastDayOfMonth();
    const monthRecords = getAttendanceByDateRange(firstDay, lastDay);
    const onTimeMonth = monthRecords.filter(r => r.status === 'on-time').length;
    const percentage = monthRecords.length > 0 ? Math.round((onTimeMonth / monthRecords.length) * 100) : 0;
    
    document.getElementById('onTimePercentage').textContent = percentage + ' %';
    
    // Update percentage circle
    const circle = document.getElementById('percentageCircle');
    if (circle) {
        const circumference = 2 * Math.PI * 40;
        const offset = circumference - (percentage / 100 * circumference);
        circle.style.strokeDasharray = `${circumference - offset} ${circumference}`;
    }
    
    // Load today's attendance table
    loadTodayAttendanceTable();
    
    // Update charts
    updateMonthlyChart();
    updateSalesChart();
}

function loadTodayAttendanceTable() {
    const today = getCurrentDate();
    const records = getAttendanceByDate(today);
    const tbody = document.getElementById('attendanceTableBody');
    
    if (!tbody) return;
    
    if (records.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem; color: var(--text-secondary);">No attendance records for today</td></tr>';
        return;
    }
    
    tbody.innerHTML = records.map(record => `
        <tr>
            <td>
                <strong>${record.employeeName}</strong>
            </td>
            <td>${record.department}</td>
            <td>${formatTime(record.clockIn)}</td>
            <td>${record.clockOut ? formatTime(record.clockOut) : '<span style="color: var(--warning-color);">In Progress</span>'}</td>
            <td>${calculateDuration(record.clockIn, record.clockOut)}</td>
            <td>
                <span class="status-badge ${record.status}">${record.status}</span>
            </td>
            <td>
                <button class="action-btn edit" onclick="editAttendance('${record.id}')" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" onclick="deleteAttendance('${record.id}')" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function loadEmployeesData() {
    const tbody = document.getElementById('employeesTableBody');
    if (!tbody) return;
    
    const users = getUsers().filter(u => u.role === 'employee');
    const firstDay = getFirstDayOfMonth();
    const lastDay = getLastDayOfMonth();
    const workingDays = getWorkingDays(firstDay, lastDay);
    
    tbody.innerHTML = users.map(user => {
        const records = getAttendanceByEmployee(user.id).filter(r => r.date >= firstDay && r.date <= lastDay);
        const attendancePercentage = calculateAttendancePercentage(records.length, workingDays);
        
        return `
            <tr>
                <td><strong>${user.id}</strong></td>
                <td>${user.name}</td>
                <td>${user.department}</td>
                <td>${user.email}</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <div style="flex: 1; background: var(--bg-primary); height: 8px; border-radius: 4px; overflow: hidden;">
                            <div style="width: ${attendancePercentage}%; height: 100%; background: ${attendancePercentage >= 80 ? 'var(--success-color)' : attendancePercentage >= 60 ? 'var(--warning-color)' : 'var(--danger-color)'};"></div>
                        </div>
                        <span style="font-weight: 600;">${attendancePercentage}%</span>
                    </div>
                </td>
                <td>
                    <button class="action-btn" onclick="viewEmployeeDetails('${user.id}')" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
    
    // Setup search and filter
    setupEmployeeSearch();
}

function setupEmployeeSearch() {
    const searchInput = document.getElementById('employeeSearch');
    const departmentFilter = document.getElementById('departmentFilter');
    
    if (searchInput) {
        searchInput.addEventListener('input', filterEmployees);
    }
    
    if (departmentFilter) {
        departmentFilter.addEventListener('change', filterEmployees);
    }
}

function filterEmployees() {
    const searchTerm = document.getElementById('employeeSearch').value.toLowerCase();
    const department = document.getElementById('departmentFilter').value;
    
    const rows = document.querySelectorAll('#employeesTableBody tr');
    rows.forEach(row => {
        const name = row.cells[1].textContent.toLowerCase();
        const dept = row.cells[2].textContent;
        
        const matchesSearch = name.includes(searchTerm);
        const matchesDept = !department || dept === department;
        
        row.style.display = matchesSearch && matchesDept ? '' : 'none';
    });
}

function loadAllAttendanceData() {
    const records = getAttendanceRecords().sort((a, b) => new Date(b.date) - new Date(a.date));
    const tbody = document.getElementById('allAttendanceTableBody');
    
    if (!tbody) return;
    
    if (records.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem;">No attendance records found</td></tr>';
        return;
    }
    
    tbody.innerHTML = records.slice(0, 50).map(record => `
        <tr>
            <td>${formatDate(record.date)}</td>
            <td><strong>${record.employeeName}</strong></td>
            <td>${record.department}</td>
            <td>${formatTime(record.clockIn)}</td>
            <td>${record.clockOut ? formatTime(record.clockOut) : '-'}</td>
            <td>${calculateDuration(record.clockIn, record.clockOut)}</td>
            <td><span class="status-badge ${record.status}">${record.status}</span></td>
            <td>
                <button class="action-btn edit" onclick="editAttendance('${record.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" onclick="deleteAttendance('${record.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function filterAttendance() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    const validation = validateDateRange(startDate, endDate);
    if (!validation.valid) {
        showToast(validation.message, 'error');
        return;
    }
    
    const records = getAttendanceByDateRange(startDate, endDate);
    const tbody = document.getElementById('allAttendanceTableBody');
    
    if (records.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem;">No records found for selected date range</td></tr>';
        return;
    }
    
    tbody.innerHTML = records.map(record => `
        <tr>
            <td>${formatDate(record.date)}</td>
            <td><strong>${record.employeeName}</strong></td>
            <td>${record.department}</td>
            <td>${formatTime(record.clockIn)}</td>
            <td>${record.clockOut ? formatTime(record.clockOut) : '-'}</td>
            <td>${calculateDuration(record.clockIn, record.clockOut)}</td>
            <td><span class="status-badge ${record.status}">${record.status}</span></td>
            <td>
                <button class="action-btn edit" onclick="editAttendance('${record.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" onclick="deleteAttendance('${record.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function setToday() {
    const today = getCurrentDate();
    document.getElementById('startDate').value = today;
    document.getElementById('endDate').value = today;
    filterAttendance();
}

function showAddAttendanceModal() {
    const modal = document.getElementById('addAttendanceModal');
    const form = document.getElementById('addAttendanceForm');
    const employeeSelect = document.getElementById('modalEmployee');
    
    // Populate employee dropdown
    const users = getUsers().filter(u => u.role === 'employee');
    employeeSelect.innerHTML = users.map(u => 
        `<option value="${u.id}">${u.name} (${u.department})</option>`
    ).join('');
    
    // Set default date to today
    document.getElementById('modalDate').value = getCurrentDate();
    
    // Clear form
    form.reset();
    document.getElementById('modalDate').value = getCurrentDate();
    
    modal.classList.add('show');
    
    // Handle form submission
    form.onsubmit = (e) => {
        e.preventDefault();
        handleAddAttendance();
    };
}

function handleAddAttendance() {
    const employeeId = document.getElementById('modalEmployee').value;
    const date = document.getElementById('modalDate').value;
    const clockIn = document.getElementById('modalClockIn').value;
    const clockOut = document.getElementById('modalClockOut').value;
    
    const user = getUserById(employeeId);
    
    // Validate time range if clock out is provided
    if (clockOut) {
        const validation = validateTimeRange(clockIn, clockOut);
        if (!validation.valid) {
            showToast(validation.message, 'error');
            return;
        }
    }
    
    const clockInDate = new Date(`${date}T${clockIn}`);
    const clockOutDate = clockOut ? new Date(`${date}T${clockOut}`) : null;
    
    const status = clockInDate.getHours() >= 9 ? 'late' : 'on-time';
    
    const record = {
        id: `ATT${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        employeeId,
        employeeName: user.name,
        department: user.department,
        date,
        clockIn: clockInDate.toISOString(),
        clockOut: clockOutDate ? clockOutDate.toISOString() : null,
        status
    };
    
    addAttendanceRecord(record);
    closeModal();
    showToast('Attendance record added successfully', 'success');
    loadDashboardData();
    loadAllAttendanceData();
}

function closeModal() {
    const modal = document.getElementById('addAttendanceModal');
    modal.classList.remove('show');
}

function editAttendance(id) {
    showToast('Edit functionality - coming soon', 'success');
}

function deleteAttendance(id) {
    if (showConfirm('Are you sure you want to delete this record?')) {
        deleteAttendanceRecord(id);
        showToast('Record deleted successfully', 'success');
        loadDashboardData();
        loadAllAttendanceData();
    }
}

function viewEmployeeDetails(employeeId) {
    showToast('Employee details view - coming soon', 'success');
}

function exportToCSV() {
    const today = getCurrentDate();
    const records = getAttendanceByDate(today);
    
    const exportData = records.map(r => ({
        Date: formatDate(r.date),
        Employee: r.employeeName,
        Department: r.department,
        'Clock In': formatTime(r.clockIn),
        'Clock Out': r.clockOut ? formatTime(r.clockOut) : 'N/A',
        'Total Hours': calculateDuration(r.clockIn, r.clockOut),
        Status: r.status
    }));
    
    window.exportToCSV(exportData, `attendance_${today}.csv`);
}

function initializeCharts() {
    // Monthly Chart
    const monthlyCtx = document.getElementById('monthlyChart');
    if (monthlyCtx) {
        monthlyChart = new Chart(monthlyCtx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Attendance',
                    data: [0, 0, 0, 0],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: '#f3f4f6' }
                    },
                    x: {
                        grid: { display: false }
                    }
                }
            }
        });
    }
    
    // Sales Chart
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
        salesChart = new Chart(salesCtx, {
            type: 'line',
            data: {
                labels: Array.from({length: 30}, (_, i) => i + 1),
                datasets: [{
                    data: Array.from({length: 30}, () => Math.floor(Math.random() * 100) + 1400),
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        display: false
                    },
                    x: {
                        display: false
                    }
                }
            }
        });
    }
}

function updateMonthlyChart() {
    if (!monthlyChart) return;
    
    const firstDay = getFirstDayOfMonth();
    const lastDay = getLastDayOfMonth();
    const records = getAttendanceByDateRange(firstDay, lastDay);
    
    // Group by weeks
    const weeks = [0, 0, 0, 0];
    records.forEach(r => {
        const date = new Date(r.date);
        const day = date.getDate();
        const weekIndex = Math.floor((day - 1) / 7);
        if (weekIndex < 4) weeks[weekIndex]++;
    });
    
    monthlyChart.data.datasets[0].data = weeks;
    monthlyChart.update();
    
    // Update totals
    document.getElementById('thisMonthValue').textContent = records.length;
    
    // Calculate last month
    const lastMonthStart = new Date(firstDay);
    lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);
    const lastMonthEnd = new Date(lastMonthStart);
    lastMonthEnd.setMonth(lastMonthEnd.getMonth() + 1, 0);
    const lastMonthRecords = getAttendanceByDateRange(
        formatDateInput(lastMonthStart),
        formatDateInput(lastMonthEnd)
    );
    document.getElementById('lastMonthValue').textContent = lastMonthRecords.length;
}

function updateSalesChart() {
    // This is placeholder - would show actual analytics in production
}