// Storage management functions

// Get all users
function getUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
}

// Get user by username
function getUserByUsername(username) {
    const users = getUsers();
    return users.find(u => u.username === username);
}

// Get user by ID
function getUserById(id) {
    const users = getUsers();
    return users.find(u => u.id === id);
}

// Get all attendance records
function getAttendanceRecords() {
    const records = localStorage.getItem('attendanceRecords');
    return records ? JSON.parse(records) : [];
}

// Get attendance records by employee ID
function getAttendanceByEmployee(employeeId) {
    const records = getAttendanceRecords();
    return records.filter(r => r.employeeId === employeeId);
}

// Get attendance records by date
function getAttendanceByDate(date) {
    const records = getAttendanceRecords();
    return records.filter(r => r.date === date);
}

// Get attendance records by date range
function getAttendanceByDateRange(startDate, endDate) {
    const records = getAttendanceRecords();
    return records.filter(r => r.date >= startDate && r.date <= endDate);
}

// Add attendance record
function addAttendanceRecord(record) {
    const records = getAttendanceRecords();
    records.push(record);
    localStorage.setItem('attendanceRecords', JSON.stringify(records));
    return record;
}

// Update attendance record
function updateAttendanceRecord(id, updatedData) {
    const records = getAttendanceRecords();
    const index = records.findIndex(r => r.id === id);
    if (index !== -1) {
        records[index] = { ...records[index], ...updatedData };
        localStorage.setItem('attendanceRecords', JSON.stringify(records));
        return records[index];
    }
    return null;
}

// Delete attendance record
function deleteAttendanceRecord(id) {
    const records = getAttendanceRecords();
    const filtered = records.filter(r => r.id !== id);
    localStorage.setItem('attendanceRecords', JSON.stringify(filtered));
    return true;
}

// Check if user is clocked in today
function isClockedInToday(employeeId) {
    const today = new Date().toISOString().split('T')[0];
    const records = getAttendanceByDate(today);
    const userRecord = records.find(r => r.employeeId === employeeId);
    return userRecord && userRecord.clockIn && !userRecord.clockOut;
}

// Get today's attendance record for employee
function getTodayAttendance(employeeId) {
    const today = new Date().toISOString().split('T')[0];
    const records = getAttendanceByDate(today);
    return records.find(r => r.employeeId === employeeId);
}

// Clock in
function clockIn(employeeId, employeeName, department) {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toISOString();
    
    // Check if already clocked in
    const existing = getTodayAttendance(employeeId);
    if (existing) {
        return { success: false, message: 'Already clocked in today' };
    }
    
    const hour = new Date().getHours();
    const status = hour >= 9 ? 'late' : 'on-time';
    
    const record = {
        id: `ATT${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        employeeId,
        employeeName,
        department,
        date: today,
        clockIn: now,
        clockOut: null,
        status
    };
    
    addAttendanceRecord(record);
    return { success: true, record };
}

// Clock out
function clockOut(employeeId) {
    const record = getTodayAttendance(employeeId);
    if (!record) {
        return { success: false, message: 'No clock-in record found' };
    }
    
    if (record.clockOut) {
        return { success: false, message: 'Already clocked out' };
    }
    
    const now = new Date().toISOString();
    updateAttendanceRecord(record.id, { clockOut: now });
    
    return { success: true, record: { ...record, clockOut: now } };
}

// Get current session
function getCurrentSession() {
    const session = localStorage.getItem('currentSession');
    return session ? JSON.parse(session) : null;
}

// Set current session
function setCurrentSession(user) {
    localStorage.setItem('currentSession', JSON.stringify(user));
}

// Clear current session
function clearCurrentSession() {
    localStorage.removeItem('currentSession');
}

// Validate login
function validateLogin(username, password, role) {
    const user = getUserByUsername(username);
    if (!user) {
        return { success: false, message: 'User not found' };
    }
    
    if (user.password !== password) {
        return { success: false, message: 'Invalid password' };
    }
    
    if (user.role !== role) {
        return { success: false, message: 'Invalid role selected' };
    }
    
    return { success: true, user };
}