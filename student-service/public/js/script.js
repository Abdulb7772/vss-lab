const API_URL = 'http://localhost:3002/api/students';
let currentStudentId = null;
let allStudents = [];

// DOM Elements
const addStudentBtn = document.getElementById('addStudentBtn');
const studentModal = document.getElementById('studentModal');
const viewModal = document.getElementById('viewModal');
const studentForm = document.getElementById('studentForm');
const closeButtons = document.querySelectorAll('.close');
const cancelBtn = document.getElementById('cancelBtn');
const searchInput = document.getElementById('searchInput');
const programFilter = document.getElementById('programFilter');
const statusFilter = document.getElementById('statusFilter');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadStudents();
    loadStatistics();
    setupEventListeners();
});

// Check authentication
function checkAuth() {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const userInfo = document.getElementById('userInfo');
    
    if (user) {
        userInfo.textContent = `Welcome, ${user.name}`;
    }
}

// Setup event listeners
function setupEventListeners() {
    addStudentBtn.addEventListener('click', () => openModal());
    cancelBtn.addEventListener('click', () => closeModal());
    
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            studentModal.style.display = 'none';
            viewModal.style.display = 'none';
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target === studentModal) studentModal.style.display = 'none';
        if (e.target === viewModal) viewModal.style.display = 'none';
    });

    studentForm.addEventListener('submit', handleFormSubmit);
    searchInput.addEventListener('input', filterStudents);
    programFilter.addEventListener('change', filterStudents);
    statusFilter.addEventListener('change', filterStudents);
}

// Load students
async function loadStudents() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        
        if (data.success) {
            allStudents = data.students;
            displayStudents(allStudents);
            populateProgramFilter();
        }
    } catch (error) {
        console.error('Error loading students:', error);
        showError('Failed to load students');
    }
}

// Load statistics
async function loadStatistics() {
    try {
        const response = await fetch(`${API_URL}/stats/overview`);
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('totalStudents').textContent = data.stats.total;
            document.getElementById('activeStudents').textContent = data.stats.active;
            document.getElementById('graduatedStudents').textContent = data.stats.graduated;
            document.getElementById('programs').textContent = data.stats.byProgram.length;
        }
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

// Display students
function displayStudents(students) {
    const tbody = document.getElementById('studentsTableBody');
    
    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No students found</td></tr>';
        return;
    }
    
    tbody.innerHTML = students.map(student => `
        <tr>
            <td>${student.studentId}</td>
            <td>${student.firstName} ${student.lastName}</td>
            <td>${student.email}</td>
            <td>${student.program}</td>
            <td>${student.semester}</td>
            <td>${student.gpa ? student.gpa.toFixed(2) : 'N/A'}</td>
            <td><span class="status-badge status-${student.status}">${student.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-view" onclick="viewStudent('${student._id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon btn-edit" onclick="editStudent('${student._id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteStudent('${student._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Filter students
function filterStudents() {
    const searchTerm = searchInput.value.toLowerCase();
    const program = programFilter.value;
    const status = statusFilter.value;
    
    let filtered = allStudents;
    
    if (searchTerm) {
        filtered = filtered.filter(s => 
            s.firstName.toLowerCase().includes(searchTerm) ||
            s.lastName.toLowerCase().includes(searchTerm) ||
            s.studentId.toLowerCase().includes(searchTerm) ||
            s.email.toLowerCase().includes(searchTerm)
        );
    }
    
    if (program) {
        filtered = filtered.filter(s => s.program === program);
    }
    
    if (status) {
        filtered = filtered.filter(s => s.status === status);
    }
    
    displayStudents(filtered);
}

// Populate program filter
function populateProgramFilter() {
    const programs = [...new Set(allStudents.map(s => s.program))];
    programFilter.innerHTML = '<option value="">All Programs</option>' + 
        programs.map(p => `<option value="${p}">${p}</option>`).join('');
}

// Open modal
function openModal(student = null) {
    currentStudentId = student?._id || null;
    document.getElementById('modalTitle').textContent = student ? 'Edit Student' : 'Add New Student';
    
    if (student) {
        document.getElementById('firstName').value = student.firstName;
        document.getElementById('lastName').value = student.lastName;
        document.getElementById('email').value = student.email;
        document.getElementById('phone').value = student.phone;
        document.getElementById('dateOfBirth').value = student.dateOfBirth?.split('T')[0];
        document.getElementById('gender').value = student.gender;
        document.getElementById('program').value = student.program;
        document.getElementById('department').value = student.department;
        document.getElementById('semester').value = student.semester;
        document.getElementById('gpa').value = student.gpa;
        document.getElementById('street').value = student.address?.street || '';
        document.getElementById('city').value = student.address?.city || '';
        document.getElementById('state').value = student.address?.state || '';
        document.getElementById('zipCode').value = student.address?.zipCode || '';
        document.getElementById('country').value = student.address?.country || '';
    } else {
        studentForm.reset();
    }
    
    studentModal.style.display = 'block';
}

// Close modal
function closeModal() {
    studentModal.style.display = 'none';
    studentForm.reset();
    currentStudentId = null;
}

// Handle form submit
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        dateOfBirth: document.getElementById('dateOfBirth').value,
        gender: document.getElementById('gender').value,
        program: document.getElementById('program').value,
        department: document.getElementById('department').value,
        semester: parseInt(document.getElementById('semester').value),
        gpa: parseFloat(document.getElementById('gpa').value) || 0,
        address: {
            street: document.getElementById('street').value,
            city: document.getElementById('city').value,
            state: document.getElementById('state').value,
            zipCode: document.getElementById('zipCode').value,
            country: document.getElementById('country').value
        }
    };
    
    try {
        const url = currentStudentId ? `${API_URL}/${currentStudentId}` : API_URL;
        const method = currentStudentId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            closeModal();
            loadStudents();
            loadStatistics();
            showSuccess(currentStudentId ? 'Student updated successfully' : 'Student added successfully');
        } else {
            showError(data.message);
        }
    } catch (error) {
        console.error('Error saving student:', error);
        showError('Failed to save student');
    }
}

// View student
async function viewStudent(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const data = await response.json();
        
        if (data.success) {
            const student = data.student;
            const detailsHTML = `
                <div class="student-detail-grid">
                    <div class="detail-item">
                        <label>Student ID</label>
                        <span>${student.studentId}</span>
                    </div>
                    <div class="detail-item">
                        <label>Full Name</label>
                        <span>${student.firstName} ${student.lastName}</span>
                    </div>
                    <div class="detail-item">
                        <label>Email</label>
                        <span>${student.email}</span>
                    </div>
                    <div class="detail-item">
                        <label>Phone</label>
                        <span>${student.phone}</span>
                    </div>
                    <div class="detail-item">
                        <label>Date of Birth</label>
                        <span>${new Date(student.dateOfBirth).toLocaleDateString()}</span>
                    </div>
                    <div class="detail-item">
                        <label>Gender</label>
                        <span>${student.gender}</span>
                    </div>
                    <div class="detail-item">
                        <label>Program</label>
                        <span>${student.program}</span>
                    </div>
                    <div class="detail-item">
                        <label>Department</label>
                        <span>${student.department}</span>
                    </div>
                    <div class="detail-item">
                        <label>Semester</label>
                        <span>${student.semester}</span>
                    </div>
                    <div class="detail-item">
                        <label>GPA</label>
                        <span>${student.gpa ? student.gpa.toFixed(2) : 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Status</label>
                        <span class="status-badge status-${student.status}">${student.status}</span>
                    </div>
                    <div class="detail-item">
                        <label>Enrollment Date</label>
                        <span>${new Date(student.enrollmentDate).toLocaleDateString()}</span>
                    </div>
                    <div class="detail-item" style="grid-column: 1 / -1;">
                        <label>Address</label>
                        <span>${student.address?.street || ''}, ${student.address?.city || ''}, ${student.address?.state || ''} ${student.address?.zipCode || ''}, ${student.address?.country || ''}</span>
                    </div>
                </div>
            `;
            
            document.getElementById('studentDetails').innerHTML = detailsHTML;
            viewModal.style.display = 'block';
        }
    } catch (error) {
        console.error('Error viewing student:', error);
        showError('Failed to load student details');
    }
}

// Edit student
async function editStudent(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const data = await response.json();
        
        if (data.success) {
            openModal(data.student);
        }
    } catch (error) {
        console.error('Error loading student:', error);
        showError('Failed to load student details');
    }
}

// Delete student
async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) return;
    
    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        const data = await response.json();
        
        if (data.success) {
            loadStudents();
            loadStatistics();
            showSuccess('Student deleted successfully');
        } else {
            showError(data.message);
        }
    } catch (error) {
        console.error('Error deleting student:', error);
        showError('Failed to delete student');
    }
}

// Notifications
function showSuccess(message) {
    alert(message); // Replace with toast notification in production
}

function showError(message) {
    alert('Error: ' + message); // Replace with toast notification in production
}
