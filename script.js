const API_BASE_URL = 'http://localhost:5001/api/contacts';
let currentDeleteId = null;
let isDeletingAll = false;

// DOM Elements
const contactForm = document.getElementById('contactForm');
const contactList = document.getElementById('contactList');
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearch');
const clearAllBtn = document.getElementById('clearAll');
const refreshBtn = document.getElementById('refreshBtn');
const deleteModal = document.getElementById('deleteModal');
const cancelDeleteBtn = document.getElementById('cancelDelete');
const confirmDeleteBtn = document.getElementById('confirmDelete');
const deleteMessage = document.getElementById('deleteMessage');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const contactCount = document.getElementById('contactCount');
const totalContacts = document.getElementById('totalContacts');

// Check server connection
async function checkServerConnection() {
    try {
        const response = await fetch(API_BASE_URL, { method: 'GET' });
        if (response.ok) {
            statusDot.className = 'status-dot online';
            statusText.textContent = 'Connected to server';
            return true;
        }
    } catch (error) {
        statusDot.className = 'status-dot offline';
        statusText.textContent = 'Server connection failed';
        return false;
    }
}

// Load all contacts
async function loadContacts() {
    try {
        contactList.innerHTML = '<div class="empty-state"><div class="loading"></div><p>Loading contacts...</p></div>';
        
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error('Failed to fetch contacts');
        
        const contacts = await response.json();
        displayContacts(contacts);
        updateContactCount(contacts.length);
        
        return contacts;
    } catch (error) {
        console.error('Error loading contacts:', error);
        contactList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle fa-3x"></i>
                <p>Failed to load contacts. Please check server connection.</p>
            </div>
        `;
        return [];
    }
}

// Display contacts
function displayContacts(contacts) {
    if (contacts.length === 0) {
        contactList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-address-book fa-3x"></i>
                <p>No contacts found. Add your first contact!</p>
            </div>
        `;
        return;
    }

    const contactsHtml = contacts.map(contact => `
        <div class="contact-item" data-id="${contact.id}">
            <div class="contact-header">
                <div class="contact-name">
                    <i class="fas fa-user-circle"></i>
                    ${contact.name}
                </div>
                <div class="contact-actions">
                    <button class="delete-btn" onclick="showDeleteModal('${contact.id}', '${contact.name}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
            <div class="contact-details">
                <div class="detail-item">
                    <i class="fas fa-phone"></i>
                    <span>${contact.phone}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-envelope"></i>
                    <span>${contact.email}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-calendar"></i>
                    <span>${formatDate(contact.createdAt)}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-id-card"></i>
                    <span>ID: ${contact.id.substring(0, 8)}...</span>
                </div>
            </div>
        </div>
    `).join('');

    contactList.innerHTML = contactsHtml;
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Update contact count
function updateContactCount(count) {
    contactCount.textContent = count;
    totalContacts.textContent = count;
}

// Search contacts
async function searchContacts(searchTerm) {
    try {
        let url = API_BASE_URL;
        if (searchTerm) {
            url = `${API_BASE_URL}/search?name=${encodeURIComponent(searchTerm)}`;
        }
        
        const response = await fetch(url);
        const contacts = await response.json();
        displayContacts(contacts);
    } catch (error) {
        console.error('Error searching contacts:', error);
    }
}

// Add new contact
async function addContact(name, phone, email) {
    try {
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, phone, email })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to add contact');
        }

        return await response.json();
    } catch (error) {
        throw error;
    }
}

// Delete contact
async function deleteContact(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete contact');
        
        await loadContacts();
    } catch (error) {
        console.error('Error deleting contact:', error);
        alert('Failed to delete contact');
    }
}

// Clear all contacts
async function clearAllContacts() {
    try {
        const response = await fetch(API_BASE_URL, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to clear contacts');
        
        await loadContacts();
    } catch (error) {
        console.error('Error clearing contacts:', error);
        alert('Failed to clear all contacts');
    }
}

// Show delete modal
function showDeleteModal(id, name = null) {
    currentDeleteId = id;
    isDeletingAll = false;
    
    if (name) {
        deleteMessage.textContent = `Are you sure you want to delete "${name}"?`;
    } else {
        deleteMessage.textContent = 'Are you sure you want to delete all contacts?';
        isDeletingAll = true;
    }
    
    deleteModal.style.display = 'flex';
}

// Hide delete modal
function hideDeleteModal() {
    deleteModal.style.display = 'none';
    currentDeleteId = null;
    isDeletingAll = false;
}

// Validate form
function validateForm(name, phone, email) {
    let isValid = true;
    
    // Clear previous errors
    document.getElementById('nameError').textContent = '';
    document.getElementById('phoneError').textContent = '';
    document.getElementById('emailError').textContent = '';
    
    // Name validation
    if (!name.trim()) {
        document.getElementById('nameError').textContent = 'Name is required';
        isValid = false;
    }
    
    // Phone validation
    if (!phone.trim()) {
        document.getElementById('phoneError').textContent = 'Phone number is required';
        isValid = false;
    }
    
    // Email validation
    if (!email.trim()) {
        document.getElementById('emailError').textContent = 'Email is required';
        isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        document.getElementById('emailError').textContent = 'Please enter a valid email';
        isValid = false;
    }
    
    return isValid;
}

// Event Listeners
document.addEventListener('DOMContentLoaded', async () => {
    // Initial setup
    await checkServerConnection();
    await loadContacts();
    
    // Setup auto-refresh for server status
    setInterval(checkServerConnection, 10000);
});

// Add contact form submission
contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const email = document.getElementById('email').value;
    
    if (!validateForm(name, phone, email)) {
        return;
    }
    
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    submitBtn.disabled = true;
    
    try {
        await addContact(name, phone, email);
        contactForm.reset();
        await loadContacts();
        alert('Contact added successfully!');
    } catch (error) {
        alert(`Error: ${error.message}`);
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
});

// Search input event
searchInput.addEventListener('input', (e) => {
    searchContacts(e.target.value);
});

// Clear search
clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchContacts('');
});

// Clear all contacts
clearAllBtn.addEventListener('click', () => {
    showDeleteModal(null);
});

// Refresh button
refreshBtn.addEventListener('click', async () => {
    const originalText = refreshBtn.innerHTML;
    refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Refreshing...';
    refreshBtn.disabled = true;
    
    await loadContacts();
    
    refreshBtn.innerHTML = originalText;
    refreshBtn.disabled = false;
});

// Delete modal events
cancelDeleteBtn.addEventListener('click', hideDeleteModal);
confirmDeleteBtn.addEventListener('click', async () => {
    if (isDeletingAll) {
        await clearAllContacts();
    } else if (currentDeleteId) {
        await deleteContact(currentDeleteId);
    }
    hideDeleteModal();
});

// Close modal when clicking outside
deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) {
        hideDeleteModal();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Escape to close modal
    if (e.key === 'Escape' && deleteModal.style.display === 'flex') {
        hideDeleteModal();
    }
    
    // Ctrl/Cmd + F to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        searchInput.focus();
    }
    
    // F5 to refresh
    if (e.key === 'F5') {
        e.preventDefault();
        loadContacts();
    }
});