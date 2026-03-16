/**
 * Role-Based Access Control (RBAC) Utility
 * Handles role checking, redirects, and logout functionality
 */

/**
 * Check if user has the required role
 * @param {string} requiredRole - 'student' or 'faculty'
 * @returns {boolean} - true if user has the required role
 */
function checkRole(requiredRole) {
  const role = localStorage.getItem('role');
  return role === requiredRole;
}

/**
 * Protect page - redirect if user doesn't have required role
 * @param {string} requiredRole - 'student' or 'faculty'
 * @param {string} message - Custom message to show (optional)
 */
function protectPage(requiredRole, message = null) {
  const role = localStorage.getItem('role');
  
  if (role !== requiredRole) {
    // Show alert with custom or default message
    const alertMessage = message || `Access denied. Please log in as a ${requiredRole}.`;
    alert(alertMessage);
    
    // Redirect to login page
    window.location.href = '/login/student.html';
    return false;
  }
  return true;
}

/**
 * Get current user data from localStorage
 * @returns {object|null} - User object or null if not logged in
 */
function getCurrentUser() {
  const role = localStorage.getItem('role');
  if (role === 'student') {
    const student = localStorage.getItem('student');
    return student ? JSON.parse(student) : null;
  } else if (role === 'faculty') {
    const faculty = localStorage.getItem('faculty');
    return faculty ? JSON.parse(faculty) : null;
  }
  return null;
}

/**
 * Check if user is logged in
 * @returns {boolean}
 */
function isLoggedIn() {
  return localStorage.getItem('role') !== null;
}

/**
 * Logout user - clear localStorage and redirect to login
 */
function logout() {
  // Clear all stored data
  localStorage.removeItem('role');
  localStorage.removeItem('student');
  localStorage.removeItem('faculty');
  
  // Redirect to login page
  window.location.href = '/login/student.html';
}

/**
 * Get role of current user
 * @returns {string|null} - 'student', 'faculty', or null
 */
function getCurrentRole() {
  return localStorage.getItem('role');
}

/**
 * Add logout button to page with event listener
 * @param {string} buttonId - ID of the logout button element
 */
function setupLogoutButton(buttonId) {
  const button = document.getElementById(buttonId);
  if (button) {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Are you sure you want to logout?')) {
        logout();
      }
    });
  }
}
