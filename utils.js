// Utility functions

// Format date to readable string
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Format date to input value (YYYY-MM-DD)
function formatDateInput(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
}

// Format time to HH:MM
function formatTime(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}

// Format time to HH:MM:SS
function formatTimeWithSeconds(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
}

// Calculate duration between two times
function calculateDuration(startTime, endTime) {
    if (!startTime || !endTime) return '-';
    
    const start = new Date(startTime);
    const end = new Date(endTime);
    const diff = end - start;
    
    if (diff < 0) return '-';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
}

// Calculate total hours in decimal
function calculateHoursDecimal(startTime, endTime) {
    if (!startTime || !endTime) return 0;
    
    const start = new Date(startTime);
    const end = new Date(endTime);
    const diff = end - start;
    
    if (diff < 0) return 0;
    
    return (diff / (1000 * 60 * 60)).toFixed(2);
}

// Get day name
function getDayName(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: 'long' });
}

// Show toast notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Show confirmation dialog
function showConfirm(message) {
    return confirm(message);
}

// Export to CSV
function exportToCSV(data, filename = 'attendance_report.csv') {
    if (!data || data.length === 0) {
        showToast('No data to export', 'error');
        return;
    }
    
    const headers = Object.keys(data[0]);
    const csvRows = [];
    
    // Add headers
    csvRows.push(headers.join(','));
    
    // Add data
    data.forEach(row => {
        const values = headers.map(header => {
            const value = row[header];
            // Escape commas and quotes
            return `"${String(value).replace(/"/g, '""')}"`;
        });
        csvRows.push(values.join(','));
    });
    
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
    
    showToast('Report exported successfully', 'success');
}

// Get current date in YYYY-MM-DD format
function getCurrentDate() {
    return new Date().toISOString().split('T')[0];
}

// Get first day of current month
function getFirstDayOfMonth() {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1).toISOString().split('T')[0];
}

// Get last day of current month
function getLastDayOfMonth() {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString().split('T')[0];
}

// Calculate attendance percentage
function calculateAttendancePercentage(presentDays, totalWorkingDays) {
    if (totalWorkingDays === 0) return 0;
    return Math.round((presentDays / totalWorkingDays) * 100);
}

// Get working days in date range (exclude weekends)
function getWorkingDays(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    let count = 0;
    
    const current = new Date(start);
    while (current <= end) {
        const day = current.getDay();
        if (day !== 0 && day !== 6) { // Not Sunday (0) or Saturday (6)
            count++;
        }
        current.setDate(current.getDate() + 1);
    }
    
    return count;
}

// Update real-time clock
function updateRealTimeClock(elementId) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    function update() {
        const now = new Date();
        element.textContent = now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
    }
    
    update();
    setInterval(update, 1000);
}

// Validate date range
function validateDateRange(startDate, endDate) {
    if (!startDate || !endDate) {
        return { valid: false, message: 'Please select both start and end dates' };
    }
    
    if (startDate > endDate) {
        return { valid: false, message: 'Start date cannot be after end date' };
    }
    
    return { valid: true };
}

// Validate time range
function validateTimeRange(startTime, endTime) {
    if (!startTime || !endTime) {
        return { valid: false, message: 'Please provide both clock in and clock out times' };
    }
    
    const start = new Date(`2000-01-01T${startTime}`);
    const end = new Date(`2000-01-01T${endTime}`);
    
    if (start >= end) {
        return { valid: false, message: 'Clock out time must be after clock in time' };
    }
    
    return { valid: true };
}

// Check if user is authenticated
function checkAuth() {
    const session = getCurrentSession();
    if (!session) {
        window.location.href = 'index.html';
        return null;
    }
    return session;
}

// Logout function
function logout() {
    if (showConfirm('Are you sure you want to logout?')) {
        clearCurrentSession();
        window.location.href = 'index.html';
    }
}