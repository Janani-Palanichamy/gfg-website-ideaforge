# Role-Based Access Control (RBAC) Implementation Guide

## Overview
This document describes the implementation of role-based access control for the GFG RIT platform. The system now supports two roles: **Student** and **Faculty**, with appropriate access controls and page protection.

---

## 1. Core Implementation

### Authentication Utility (`assets/auth.js`)
A new shared utility file has been created to handle all RBAC-related operations:

#### Key Functions:

**`checkRole(requiredRole)`**
- Checks if the current user has the specified role
- Returns: `boolean`
- Usage: `checkRole('student')` or `checkRole('faculty')`

**`protectPage(requiredRole, message)`**
- Protects a page by requiring a specific role
- If user doesn't have the role, displays an alert and redirects to login
- Must be called at the top of each page that needs protection
- Usage:
  ```javascript
  <script src="../assets/auth.js"></script>
  <script>
    protectPage('student', 'Only students can access this page.');
  </script>
  ```

**`getCurrentUser()`**
- Returns the current user object from localStorage
- Returns: `{id, name, email, ...}` or `null`

**`getCurrentRole()`**
- Returns the current user's role
- Returns: `'student'`, `'faculty'`, or `null`

**`isLoggedIn()`**
- Checks if any user is logged in
- Returns: `boolean`

**`logout()`**
- Clears all localStorage data and redirects to login page
- Automatically called when logout button is clicked

**`setupLogoutButton(buttonId)`**
- Attaches logout functionality to a button element
- Usage: `setupLogoutButton('logoutBtn')`

---

## 2. Storage in localStorage

After successful login, the following data is stored:

### Student Login
```javascript
localStorage.setItem('role', 'student');
localStorage.setItem('student', JSON.stringify({
  id: 123,
  name: 'Student Name',
  email: 'student@rit.edu',
  department: 'CSE',
  year: 2
}));
```

### Faculty Login
```javascript
localStorage.setItem('role', 'faculty');
localStorage.setItem('faculty', JSON.stringify({
  id: 456,
  name: 'Faculty Name',
  email: 'faculty@rit.edu',
  role: 'Associate Professor'
}));
```

---

## 3. Login Redirects

### For Students
- **Login Page**: `/login/student.html`
- **API Endpoint**: `POST /api/login/student`
- **Redirect After Login**: `/Community%20Dashboard/index.html`

### For Faculty
- **Login Page**: `/login/faculty.html`
- **API Endpoint**: `POST /api/login/faculty`
- **Redirect After Login**: `/faculty-dashboard/index.html`

---

## 4. Protected Pages

### Student-Only Pages
These pages will redirect to login if accessed by non-students:
1. **Community Dashboard** (`Community Dashboard/index.html`)
   - Browse and follow academic communities
   
2. **Event View** (`Event View/index.html`)
   - View and register for events
   
3. **Learning Resources** (`learning-resources.html`)
   - Access educational materials
   
4. ~~Create Session~~ (see Faculty-Only)
   - Students can register for sessions here (view-only)

### Faculty-Only Pages
These pages will redirect to login if accessed by non-faculty:
1. **Faculty Dashboard** (`faculty-dashboard/index.html`)
   - View created sessions and student registrations
   
2. **Create Session** (`create session/index.html`)
   - Faculty can create and manage sessions

---

## 5. Navigation Updates

### Logout Button
All protected pages now have a **Logout** button instead of a login link:
- **Color**: Red (#e74c3c) to indicate logout action
- **Functionality**: Clears all session data and redirects to login page
- **Confirmation**: Users are prompted to confirm before logging out

### User Display
All dashboards now display the logged-in user's information:
- **User Name**: Retrieved from localStorage
- **User Email**: Retrieved from localStorage
- **Role Badge**: Shows "Student" or "Faculty" badge

---

## 6. Logout Feature

### Implementation
Every protected page includes:
1. A logout button in the navigation
2. A JavaScript event handler that:
   - Shows a confirmation dialog
   - Clears localStorage (`role`, `student`, `faculty`)
   - Redirects to the appropriate login page

### Example
```html
<a href="#" onclick="logout(); return false;" class="nav-link logout-style">
  Logout
</a>
```

---

## 7. Files Modified

### New Files Created:
- `assets/auth.js` - RBAC utility library

### Files Modified (Frontend):

#### Login Pages (No changes to API calls - already working):
- `login/student.html` - ✓ Stores role and redirects correctly
- `login/faculty.html` - ✓ Stores role and redirects correctly

#### Student-Protected Pages:
- `Community Dashboard/index.html`
  - Added role check script
  - Changed login link to logout button
  - Updated user display
  
- `Event View/index.html`
  - Added role check script
  - Changed login link to logout button
  - Updated user display
  
- `learning-resources.html`
  - Added role check script
  - Changed login link to logout button

#### Faculty-Protected Pages:
- `faculty-dashboard/index.html`
  - Added role check script
  - Updated logout button to use auth.js function
  
- `create session/index.html`
  - Added role check script (faculty-only)
  - Changed login link to logout button
  - Updated user display

---

## 8. Testing the Implementation

### Test Student Access:
1. Go to `http://localhost:3000/login/student.html`
2. Enter student credentials
3. Should redirect to Community Dashboard
4. Should be able to access: Community Dashboard, Events, Learning Resources
5. Should NOT be able to access: Faculty Dashboard, Create Session
6. Should see Logout button in navigation

### Test Faculty Access:
1. Go to `http://localhost:3000/login/faculty.html`
2. Enter faculty credentials
3. Should redirect to Faculty Dashboard
4. Should be able to access: Faculty Dashboard, Create Session
5. Student pages should redirect with "Access denied" message
6. Should see Logout button in navigation

### Test Logout:
1. Log in as any role
2. Click Logout button
3. Should be prompted to confirm
4. localStorage should be cleared
5. Should redirect to login page

---

## 9. Security Notes

### Frontend-Only Protection:
- ⚠️ These protections are **frontend-only**
- A user could disable JavaScript or manipulate localStorage manually
- For production, implement backend JWT/session validation

### Recommendations:
1. Add token-based authentication (JWT)
2. Validate role on backend before serving protected API endpoints
3. Set appropriate CORS and Content Security Policy headers
4. Use HTTP-only cookies instead of localStorage for sensitive data

---

## 10. Future Enhancements

1. **Backend Role Validation**: Validate user roles on the server
2. **Session Timeout**: Auto-logout after inactivity
3. **Remember Me**: Optional persistent login
4. **Role-Based API Access**: Restrict API calls by role
5. **Audit Logging**: Track user actions
6. **Single Sign-On (SSO)**: Integrate with institution's SSO

---

## 11. Troubleshooting

### Issue: Page redirects to login immediately
**Solution**: Ensure you're logged in by checking browser's localStorage
```javascript
console.log(localStorage.getItem('role'));
```

### Issue: User info not displaying
**Solution**: Ensure user JSON is properly stored after login
```javascript
console.log(JSON.parse(localStorage.getItem('student')));
```

### Issue: Logout not working
**Solution**: Check browser console for JavaScript errors
```javascript
// Manual test
logout();
```

---

Generated: March 16, 2026
Version: 1.0
