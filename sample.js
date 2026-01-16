// Initialize sample data
function initializeSampleData() {
    // Check if data already exists
    if (localStorage.getItem('users')) {
        return;
    }

    // Sample users
    const users = [
        {
            id: 'EMP001',
            username: 'admin',
            password: 'admin123',
            role: 'admin',
            name: 'Admin User',
            email: 'admin@ams.com',
            department: 'Management'
        },
        {
            id: 'EMP002',
            username: 'john.doe',
            password: 'password123',
            role: 'employee',
            name: 'John Doe',
            email: 'john.doe@company.com',
            department: 'IT'
        },
        {
            id: 'EMP003',
            username: 'jane.smith',
            password: 'password123',
            role: 'employee',
            name: 'Jane Smith',
            email: 'jane.smith@company.com',
            department: 'HR'
        },
        {
            id: 'EMP004',
            username: 'bob.wilson',
            password: 'password123',
            role: 'employee',
            name: 'Bob Wilson',
            email: 'bob.wilson@company.com',
            department: 'Sales'
        },
        {
            id: 'EMP005',
            username: 'alice.brown',
            password: 'password123',
            role: 'employee',
            name: 'Alice Brown',
            email: 'alice.brown@company.com',
            department: 'Marketing'
        },
        {
            id: 'EMP006',
            username: 'mike.jones',
            password: 'password123',
            role: 'employee',
            name: 'Mike Jones',
            email: 'mike.jones@company.com',
            department: 'IT'
        }
    ];

    // Generate sample attendance data for the past 30 days
    const attendanceRecords = [];
    const today = new Date();
    
    users.filter(u => u.role === 'employee').forEach(user => {
        for (let i = 0; i < 30; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            
            // Skip weekends
            if (date.getDay() === 0 || date.getDay() === 6) continue;
            
            // 85% attendance rate
            if (Math.random() > 0.15) {
                const clockInHour = 8 + Math.floor(Math.random() * 2); // 8-9 AM
                const clockInMinute = Math.floor(Math.random() * 60);
                const clockOutHour = 17 + Math.floor(Math.random() * 2); // 5-6 PM
                const clockOutMinute = Math.floor(Math.random() * 60);
                
                const clockIn = new Date(date);
                clockIn.setHours(clockInHour, clockInMinute, 0, 0);
                
                const clockOut = new Date(date);
                clockOut.setHours(clockOutHour, clockOutMinute, 0, 0);
                
                attendanceRecords.push({
                    id: `ATT${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    employeeId: user.id,
                    employeeName: user.name,
                    department: user.department,
                    date: date.toISOString().split('T')[0],
                    clockIn: clockIn.toISOString(),
                    clockOut: clockOut.toISOString(),
                    status: clockInHour >= 9 ? 'late' : 'on-time'
                });
            }
        }
    });

    // Save to localStorage
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
}

// Initialize on page load
initializeSampleData();