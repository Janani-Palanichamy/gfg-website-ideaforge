# 🚀 GFG RIT Website - Quick Start Guide

## ⚡ SETUP STEPS (5 minutes)

### Step 1: Install MySQL
Ensure MySQL Server is installed and running on your system.

### Step 2: Create Database & Tables
```bash
# Open MySQL Command Line or MySQL Workbench
mysql -u root -p

# Run these commands:
CREATE DATABASE gfg_rit;
USE gfg_rit;
SOURCE database.sql;  # Run the SQL file in your project root
```

Or simply copy-paste all SQL from `database.sql` into MySQL client.

### Step 3: Install Dependencies
```bash
cd path/to/geeksforgeeks
npm install
```

### Step 4: Start Server
```bash
npm start
# Server runs on http://localhost:3000
```

---

## 🧪 TEST THE SYSTEM

### 1. Test Database
```bash
# Insert sample data (from IMPLEMENTATION_GUIDE.md)
# Or manually add users to database
```

### 2. Test Create Session Form
1. Go to `http://localhost:3000/create%20session/index.html`
2. Fill in the form (all required fields marked with *)
3. Click "Publish Session"
4. Check console for success message

### 3. Test Event View
1. Go to `http://localhost:3000/Event%20View/index.html`
2. See dynamically loaded sessions
3. Click on sessions to view details

### 4. Test New Pages
1. Click "Learning Resources" link - should show 6 resource cards
2. Click "Placement Training" link - should show 6 training cards
3. All cards should link externally to GeeksforGeeks

---

## 📊 NEW ENDPOINTS

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/login/student` | Login student |
| POST | `/api/login/faculty` | Login faculty |
| GET | `/api/sessions` | Get all sessions |
| GET | `/api/sessions/:id` | Get one session |
| POST | `/api/sessions` | Create new session |

---

## 📁 NEW/MODIFIED FILES

✨ **NEW FILES:**
- `database.sql` - SQL table definitions
- `learning-resources.html` - New page
- `placement-training.html` - New page
- `IMPLEMENTATION_GUIDE.md` - Full documentation

📝 **MODIFIED FILES:**
- `package.json` - Added mysql2
- `server.js` - Added APIs and MySQL
- `create session/index.html` - Added speaker name field + updated navbar
- `create session/script.js` - Form now submits to API
- `Event View/index.html` - Updated navbar
- `Event View/script.js` - Now loads sessions dynamically

---

## 💡 TIPS

✅ **Working?** You should see:
- Form submissions save to database
- Sessions appear in Event View immediately
- New pages work with navigation
- All links are active in navbar

❌ **Troubleshooting:**
1. Check console (F12) for errors
2. Verify MySQL is running
3. Check server logs for connection errors
4. Ensure database exists: `SHOW DATABASES;`
5. Verify tables created: `USE gfg_rit; SHOW TABLES;`

---

## 🎯 DEFAULT TEST CREDENTIALS

After inserting sample data:

**Faculty:**
- Email: `john.smith@rit.edu`
- Password: `password123`

**Student:**
- Email: `alice.kumar@student.rit.edu`
- Password: `password123`

---

## 🎨 COLOR THEME

Primary Green: `#2f8d46`
Dark Green: `#1f6f35`
Light Green: `#e6f5eb`

All pages use consistent GFG theming.

---

## 📞 SUPPORT

Refer to `IMPLEMENTATION_GUIDE.md` for:
- Detailed API documentation
- Security recommendations
- Advanced setup options
- Troubleshooting guide

---

**You're all set! Navigate to http://localhost:3000 to get started.**
