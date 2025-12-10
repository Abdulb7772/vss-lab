const API_URL = 'http://localhost:3003/api/fees';
let currentFeeId = null;
let allFees = [];

// DOM Elements
const addFeeBtn = document.getElementById('addFeeBtn');
const feeModal = document.getElementById('feeModal');
const paymentModal = document.getElementById('paymentModal');
const viewModal = document.getElementById('viewModal');
const feeForm = document.getElementById('feeForm');
const paymentForm = document.getElementById('paymentForm');
const closeButtons = document.querySelectorAll('.close');
const cancelBtn = document.getElementById('cancelBtn');
const cancelPayment = document.getElementById('cancelPayment');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const feeTypeFilter = document.getElementById('feeTypeFilter');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadFees();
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
    addFeeBtn.addEventListener('click', () => openFeeModal());
    cancelBtn.addEventListener('click', () => closeFeeModal());
    cancelPayment.addEventListener('click', () => closePaymentModal());
    
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            feeModal.style.display = 'none';
            paymentModal.style.display = 'none';
            viewModal.style.display = 'none';
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target === feeModal) feeModal.style.display = 'none';
        if (e.target === paymentModal) paymentModal.style.display = 'none';
        if (e.target === viewModal) viewModal.style.display = 'none';
    });

    feeForm.addEventListener('submit', handleFeeFormSubmit);
    paymentForm.addEventListener('submit', handlePaymentSubmit);
    searchInput.addEventListener('input', filterFees);
    statusFilter.addEventListener('change', filterFees);
    feeTypeFilter.addEventListener('change', filterFees);
}

// Load fees
async function loadFees() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        
        if (data.success) {
            allFees = data.fees;
            displayFees(allFees);
        }
    } catch (error) {
        console.error('Error loading fees:', error);
        showError('Failed to load fees');
    }
}

// Load statistics
async function loadStatistics() {
    try {
        const response = await fetch(`${API_URL}/stats/overview`);
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('totalRecords').textContent = data.stats.totalRecords;
            document.getElementById('paidFees').textContent = data.stats.paid;
            document.getElementById('pendingFees').textContent = data.stats.pending;
            document.getElementById('overdueFees').textContent = data.stats.overdue;
            
            document.getElementById('totalAmount').textContent = `$${data.stats.totalAmount.toLocaleString()}`;
            document.getElementById('totalPaid').textContent = `$${data.stats.totalPaid.toLocaleString()}`;
            document.getElementById('totalPending').textContent = `$${(data.stats.totalAmount - data.stats.totalPaid).toLocaleString()}`;
        }
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

// Display fees
function displayFees(fees) {
    const tbody = document.getElementById('feesTableBody');
    
    if (fees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">No fee records found</td></tr>';
        return;
    }
    
    tbody.innerHTML = fees.map(fee => {
        const balance = fee.amount - fee.paidAmount;
        return `
            <tr>
                <td>${fee.studentId}</td>
                <td>${fee.studentName}</td>
                <td>${fee.feeType}</td>
                <td>${fee.semester}</td>
                <td>$${fee.amount.toFixed(2)}</td>
                <td>$${fee.paidAmount.toFixed(2)}</td>
                <td>${new Date(fee.dueDate).toLocaleDateString()}</td>
                <td><span class="status-badge status-${fee.status}">${fee.status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon btn-view" onclick="viewFee('${fee._id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${fee.status !== 'paid' ? `
                        <button class="btn-icon btn-pay" onclick="openPaymentModal('${fee._id}')">
                            <i class="fas fa-credit-card"></i>
                        </button>
                        ` : ''}
                        <button class="btn-icon btn-edit" onclick="editFee('${fee._id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon btn-delete" onclick="deleteFee('${fee._id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Filter fees
function filterFees() {
    const searchTerm = searchInput.value.toLowerCase();
    const status = statusFilter.value;
    const feeType = feeTypeFilter.value;
    
    let filtered = allFees;
    
    if (searchTerm) {
        filtered = filtered.filter(f => 
            f.studentId.toLowerCase().includes(searchTerm) ||
            f.studentName.toLowerCase().includes(searchTerm)
        );
    }
    
    if (status) {
        filtered = filtered.filter(f => f.status === status);
    }
    
    if (feeType) {
        filtered = filtered.filter(f => f.feeType === feeType);
    }
    
    displayFees(filtered);
}

// Open fee modal
function openFeeModal(fee = null) {
    currentFeeId = fee?._id || null;
    document.getElementById('modalTitle').textContent = fee ? 'Edit Fee' : 'Add New Fee';
    
    if (fee) {
        document.getElementById('studentId').value = fee.studentId;
        document.getElementById('studentName').value = fee.studentName;
        document.getElementById('semester').value = fee.semester;
        document.getElementById('feeType').value = fee.feeType;
        document.getElementById('amount').value = fee.amount;
        document.getElementById('dueDate').value = fee.dueDate.split('T')[0];
        document.getElementById('description').value = fee.description || '';
    } else {
        feeForm.reset();
    }
    
    feeModal.style.display = 'block';
}

// Close fee modal
function closeFeeModal() {
    feeModal.style.display = 'none';
    feeForm.reset();
    currentFeeId = null;
}

// Handle fee form submit
async function handleFeeFormSubmit(e) {
    e.preventDefault();
    
    const formData = {
        studentId: document.getElementById('studentId').value,
        studentName: document.getElementById('studentName').value,
        semester: document.getElementById('semester').value,
        feeType: document.getElementById('feeType').value,
        amount: parseFloat(document.getElementById('amount').value),
        dueDate: document.getElementById('dueDate').value,
        description: document.getElementById('description').value
    };
    
    try {
        const url = currentFeeId ? `${API_URL}/${currentFeeId}` : API_URL;
        const method = currentFeeId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            closeFeeModal();
            loadFees();
            loadStatistics();
            showSuccess(currentFeeId ? 'Fee updated successfully' : 'Fee added successfully');
        } else {
            showError(data.message);
        }
    } catch (error) {
        console.error('Error saving fee:', error);
        showError('Failed to save fee');
    }
}

// Open payment modal
async function openPaymentModal(feeId) {
    try {
        const response = await fetch(`${API_URL}/${feeId}`);
        const data = await response.json();
        
        if (data.success) {
            const fee = data.fee;
            const balance = fee.amount - fee.paidAmount;
            
            currentFeeId = feeId;
            
            const paymentInfo = document.getElementById('paymentInfo');
            paymentInfo.innerHTML = `
                <p><strong>Student:</strong> <span>${fee.studentName} (${fee.studentId})</span></p>
                <p><strong>Fee Type:</strong> <span>${fee.feeType}</span></p>
                <p><strong>Total Amount:</strong> <span>$${fee.amount.toFixed(2)}</span></p>
                <p><strong>Paid Amount:</strong> <span>$${fee.paidAmount.toFixed(2)}</span></p>
                <p><strong>Balance:</strong> <span class="text-danger">$${balance.toFixed(2)}</span></p>
            `;
            
            document.getElementById('paymentAmount').value = balance.toFixed(2);
            document.getElementById('paymentAmount').max = balance;
            
            paymentModal.style.display = 'block';
        }
    } catch (error) {
        console.error('Error loading fee:', error);
        showError('Failed to load fee details');
    }
}

// Close payment modal
function closePaymentModal() {
    paymentModal.style.display = 'none';
    paymentForm.reset();
    currentFeeId = null;
}

// Handle payment submit
async function handlePaymentSubmit(e) {
    e.preventDefault();
    
    const paymentData = {
        amount: parseFloat(document.getElementById('paymentAmount').value),
        paymentMethod: document.getElementById('paymentMethod').value
    };
    
    try {
        const response = await fetch(`${API_URL}/${currentFeeId}/pay`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(paymentData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            closePaymentModal();
            loadFees();
            loadStatistics();
            showSuccess(`Payment processed successfully! Transaction ID: ${data.transactionId}`);
        } else {
            showError(data.message);
        }
    } catch (error) {
        console.error('Error processing payment:', error);
        showError('Failed to process payment');
    }
}

// View fee
async function viewFee(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const data = await response.json();
        
        if (data.success) {
            const fee = data.fee;
            const balance = fee.amount - fee.paidAmount;
            
            const detailsHTML = `
                <div class="fee-detail-grid">
                    <div class="detail-item">
                        <label>Student ID</label>
                        <span>${fee.studentId}</span>
                    </div>
                    <div class="detail-item">
                        <label>Student Name</label>
                        <span>${fee.studentName}</span>
                    </div>
                    <div class="detail-item">
                        <label>Semester</label>
                        <span>${fee.semester}</span>
                    </div>
                    <div class="detail-item">
                        <label>Fee Type</label>
                        <span>${fee.feeType}</span>
                    </div>
                    <div class="detail-item">
                        <label>Amount</label>
                        <span>$${fee.amount.toFixed(2)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Paid Amount</label>
                        <span>$${fee.paidAmount.toFixed(2)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Balance</label>
                        <span>$${balance.toFixed(2)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Due Date</label>
                        <span>${new Date(fee.dueDate).toLocaleDateString()}</span>
                    </div>
                    <div class="detail-item">
                        <label>Status</label>
                        <span class="status-badge status-${fee.status}">${fee.status}</span>
                    </div>
                    ${fee.paymentDate ? `
                    <div class="detail-item">
                        <label>Payment Date</label>
                        <span>${new Date(fee.paymentDate).toLocaleDateString()}</span>
                    </div>
                    ` : ''}
                    ${fee.paymentMethod ? `
                    <div class="detail-item">
                        <label>Payment Method</label>
                        <span>${fee.paymentMethod}</span>
                    </div>
                    ` : ''}
                    ${fee.transactionId ? `
                    <div class="detail-item">
                        <label>Transaction ID</label>
                        <span>${fee.transactionId}</span>
                    </div>
                    ` : ''}
                    ${fee.description ? `
                    <div class="detail-item" style="grid-column: 1 / -1;">
                        <label>Description</label>
                        <span>${fee.description}</span>
                    </div>
                    ` : ''}
                </div>
            `;
            
            document.getElementById('feeDetails').innerHTML = detailsHTML;
            viewModal.style.display = 'block';
        }
    } catch (error) {
        console.error('Error viewing fee:', error);
        showError('Failed to load fee details');
    }
}

// Edit fee
async function editFee(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const data = await response.json();
        
        if (data.success) {
            openFeeModal(data.fee);
        }
    } catch (error) {
        console.error('Error loading fee:', error);
        showError('Failed to load fee details');
    }
}

// Delete fee
async function deleteFee(id) {
    if (!confirm('Are you sure you want to delete this fee record?')) return;
    
    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        const data = await response.json();
        
        if (data.success) {
            loadFees();
            loadStatistics();
            showSuccess('Fee deleted successfully');
        } else {
            showError(data.message);
        }
    } catch (error) {
        console.error('Error deleting fee:', error);
        showError('Failed to delete fee');
    }
}

// Notifications
function showSuccess(message) {
    alert(message); // Replace with toast notification in production
}

function showError(message) {
    alert('Error: ' + message); // Replace with toast notification in production
}
