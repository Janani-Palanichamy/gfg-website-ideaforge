# GFG RIT Website Enhancement - Implementation Guide

## Overview
Your GFG RIT website has been successfully enhanced with a MySQL database, authentication APIs, dynamic session management, and two new feature pages. This guide covers all changes and setup instructions.

---

## 📊 DATABASE SETUP

### SQL Queries Created
File: `database.sql`

Creates three tables:

1. **students** - Student user accounts
   - id (INT, PRIMARY KEY, AUTO_INCREMENT)
   - name (VARCHAR)
   - email (VARCHAR, UNIQUE)
   - password (VARCHAR)
   - department (VARCHAR)
   - year (INT)
   - created_at (TIMESTAMP)

2. **faculty** - Faculty user accounts
   - id (INT, PRIMARY KEY, AUTO_INCREMENT)
   - name (VARCHAR)
   - email (VARCHAR, UNIQUE)
   - password (VARCHAR)
   - role (VARCHAR)
   - created_at (TIMESTAMP)

3. **sessions** - Session/Event records
   - id (INT, PRIMARY KEY, AUTO_INCREMENT)
   - session_title (VARCHAR)
   - speaker_name (VARCHAR)
   - date (DATE)
   - time (TIME)
   - description (TEXT)
   - created_by (INT, FOREIGN KEY → faculty.id)
   - created_at (TIMESTAMP)

### Setup Instructions

**Option 1: Using MySQL Workbench**
```sql
-- Create database
CREATE DATABASE gfg_rit;
USE gfg_rit;

-- Then run the contents of database.sql
SOURCE database.sql;
```

**Option 2: Using Command Line**
```bash
mysql -u root -p < database.sql
```

---

## 🔧 BACKEND SETUP

### Updated Dependencies
File: `package.json`

Added `mysql2` package:
```json
"mysql2": "^3.6.5"
```

Install with:
```bash
npm install
```

### Environment Variables
Create a `.env` file in your root directory (optional):
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=gfg_rit
PORT=3000
```

If not provided, defaults are:
- DB_HOST: localhost
- DB_USER: root
- DB_PASSWORD: (empty)
- DB_NAME: gfg_rit
- PORT: 3000

### API Endpoints

#### Authentication

**POST /api/login/student**
```javascript
Request:
{
  "email": "student@example.com",
  "password": "password123"
}

Response (Success):
{
  "success": true,
  "role": "student",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "student@example.com",
    "department": "CSE",
    "year": 2
  },
  "message": "Login successful"
}

Response (Error):
{
  "error": "Invalid email or password"
}
```

**POST /api/login/faculty**
```javascript
Request:
{
  "email": "faculty@example.com",
  "password": "password123"
}

Response (Success):
{
  "success": true,
  "role": "faculty",
  "user": {
    "id": 1,
    "name": "Dr. Smith",
    "email": "faculty@example.com",
    "role": "Associate Professor"
  },
  "message": "Login successful"
}
```

#### Session Management

**GET /api/sessions**
```javascript
Response:
[
  {
    "id": 1,
    "session_title": "Introduction to AI",
    "speaker_name": "Dr. Smith",
    "date": "2024-03-20",
    "time": "14:00:00",
    "description": "Learn the basics of artificial intelligence...",
    "created_by": 1,
    "faculty_name": "Dr. Smith",
    "created_at": "2024-03-16T10:30:00Z"
  },
  ...
]
```

**GET /api/sessions/:id**
```javascript
Response:
{
  "id": 1,
  "session_title": "Introduction to AI",
  "speaker_name": "Dr. Smith",
  "date": "2024-03-20",
  "time": "14:00:00",
  "description": "Learn the basics of artificial intelligence...",
  "created_by": 1,
  "faculty_name": "Dr. Smith",
  "created_at": "2024-03-16T10:30:00Z"
}
```

**POST /api/sessions**
```javascript
Request:
{
  "session_title": "Introduction to AI",
  "speaker_name": "Dr. Smith",
  "date": "2024-03-20",
  "time": "14:00:00",
  "description": "Learn the basics of artificial intelligence...",
  "created_by": 1  // Optional, defaults to null
}

Response (Success):
{
  "success": true,
  "id": 1,
  "message": "Session created successfully"
}

Response (Error):
{
  "error": "Missing required fields: session_title, speaker_name, date, time"
}
```

---

## 🎨 FRONTEND UPDATES

### New Pages

#### 1. Learning Resources (`learning-resources.html`)
- Location: Root directory
- Features:
  - 6 resource cards: Data Structures, Algorithms, Web Development, Machine Learning, Programming Languages, Database Systems
  - Each card links to relevant GeeksforGeeks sections
  - Responsive grid layout
  - Hover animations and card shadows
  - GFG green theme (#2f8d46)
  - Navigation with all 7 pages

#### 2. Placement Training (`placement-training.html`)
- Location: Root directory
- Features:
  - 6 training cards: DSA Prep, System Design, Coding Interview, Aptitude, Resume, Interview Experiences
  - Links to placement preparation resources
  - Responsive design with modern UI
  - Consistent theming with Learning Resources
  - Full navigation menu

### Updated Pages

#### Create Session (`create session/index.html`)
**New Field Added:**
- Speaker/Instructor Name (required field)

**Form Fields:**
- Session Title ✓
- Speaker Name ✓ (NEW)
- Description ✓
- Session Type ✓
- Department
- Tags
- Intended Audience
- Date ✓
- Start Time ✓
- End Time
- Format (On-campus/Online/Hybrid) ✓
- Location/Link ✓
- Max Capacity
- Registration Type
- Resources/Links

**Updated Navbar:**
- Added Learning Resources link
- Added Placement Training link
- Maintains existing navigation

#### Event View (`Event View/index.html`)
**Updates:**
- Dynamic session loading from database
- Sessions rendered as cards fetched from `/api/sessions`
- Interactive card selection with detail panel
- Formatted date/time display
- Faculty name display
- Session descriptions in detail panel

**Updated Navbar:**
- Added Learning Resources link
- Added Placement Training link

---

## 🚀 RUNNING THE SERVER

```bash
# Start the server
npm start

# The server will run on http://localhost:3000
```

---

## 📝 SAMPLE DATA INSERTION

To test the system, insert sample data into the database:

```sql
-- Insert Sample Faculty
INSERT INTO faculty (name, email, password, role) VALUES
('Dr. John Smith', 'john.smith@rit.edu', 'password123', 'Associate Professor'),
('Dr. Sarah Johnson', 'sarah.johnson@rit.edu', 'password123', 'Assistant Professor'),
('Prof. Michael Brown', 'michael.brown@rit.edu', 'password123', 'Professor');

-- Insert Sample Students
INSERT INTO students (name, email, password, department, year) VALUES
('Alice Kumar', 'alice.kumar@student.rit.edu', 'password123', 'Computer Science', 2),
('Bob Patel', 'bob.patel@student.rit.edu', 'password123', 'Information Technology', 3),
('Carol Wilson', 'carol.wilson@student.rit.edu', 'password123', 'Computer Science', 1);

-- Insert Sample Sessions
INSERT INTO sessions (session_title, speaker_name, date, time, description, created_by) VALUES
('Introduction to AI', 'Dr. John Smith', '2024-03-20', '14:00:00', 'Learn the fundamentals of artificial intelligence and machine learning concepts.', 1),
('Web Development Masterclass', 'Dr. Sarah Johnson', '2024-03-22', '10:00:00', 'Deep dive into modern web development with React and Node.js.', 2),
('Data Structures Workshop', 'Prof. Michael Brown', '2024-03-25', '15:00:00', 'Master essential data structures for coding interviews.', 3);
```

---

## 🔒 SECURITY NOTES

⚠️ **Current Implementation:**
- Passwords are stored in plain text (NOT RECOMMENDED for production)

**For Production:**
1. Install bcrypt: `npm install bcrypt`
2. Hash passwords before storing:
```javascript
const bcrypt = require('bcrypt');
const hashedPassword = await bcrypt.hash(password, 10);
```
3. Verify passwords during login:
```javascript
const isValid = await bcrypt.compare(plainPassword, hashedPassword);
```
4. Implement JWT tokens for session management
5. Add CORS restrictions for specific domains
6. Use HTTPS in production

---

## 📱 RESPONSIVE DESIGN

All pages are fully responsive with:
- Mobile-first approach
- Breakpoints at 768px for tablets
- Optimized grid layouts
- Touch-friendly buttons and navigation
- Readable typography on all screen sizes

---

## 🎯 USER WORKFLOW

### Faculty Workflow
1. Navigate to "Create Session"
2. Fill in session details (Title, Speaker Name, Description, etc.)
3. Set date and time
4. Click "Publish Session"
5. Session is saved to database and visible to students

### Student Workflow
1. Navigate to "Event View"
2. Browse dynamically loaded sessions
3. Click on sessions to see details
4. Can register/view more information (ready for expansion)

### Resource Discovery
1. Click "Learning Resources" to access learning materials
2. Click "Placement Training" for interview prep resources
3. All cards link directly to GeeksforGeeks resources

---

## 🧪 TESTING

### Test Login Endpoints
```bash
# Test Student Login
curl -X POST http://localhost:3000/api/login/student \
  -H "Content-Type: application/json" \
  -d '{"email":"alice.kumar@student.rit.edu","password":"password123"}'

# Test Faculty Login
curl -X POST http://localhost:3000/api/login/faculty \
  -H "Content-Type: application/json" \
  -d '{"email":"john.smith@rit.edu","password":"password123"}'
```

### Test Session Creation
```bash
curl -X POST http://localhost:3000/api/sessions \
  -H "Content-Type: application/json" \
  -d '{
    "session_title":"Test Workshop",
    "speaker_name":"Dr. Test",
    "date":"2024-04-10",
    "time":"16:00:00",
    "description":"A test workshop",
    "created_by":1
  }'
```

### Test Session Retrieval
```bash
curl http://localhost:3000/api/sessions
```

---

## 📂 FILE STRUCTURE

```
geeksforgeeks/
├── database.sql                    # SQL table creation queries
├── package.json                    # Updated with mysql2
├── server.js                       # Updated with new APIs
├── learning-resources.html         # NEW: Learning resources page
├── placement-training.html         # NEW: Placement training page
├── create session/
│   ├── index.html                 # Updated with speaker name field
│   ├── script.js                  # Updated to submit to API
│   └── style.css
├── Event View/
│   ├── index.html                 # Updated navbar
│   ├── script.js                  # Updated to load sessions dynamically
│   └── style.css
└── [Other existing files...]
```

---

## 🔄 WORKFLOW SUMMARY

1. **Database** → Create tables with SQL queries
2. **Backend** → Express.js handles HTTP requests + MySQL queries
3. **Form Submission** → "Create Session" sends data to `/api/sessions`
4. **Data Storage** → Sessions saved in MySQL database
5. **Dynamic Loading** → "Event View" fetches sessions from `/api/sessions`
6. **Display** → Sessions rendered as interactive cards

---

## 🚨 Troubleshooting

**Q: "Can't connect to MySQL server"**
- Ensure MySQL is running
- Check DB_HOST, DB_USER, DB_PASSWORD in environment
- Verify database exists: `SHOW DATABASES;`

**Q: "Module not found: mysql2"**
- Run: `npm install`

**Q: Sessions not appearing on Event View**
- Check browser console for fetch errors
- Verify `/api/sessions` endpoint returns data
- Ensure database has session records

**Q: Form submission fails**
- Check network tab in DevTools for error responses
- Verify all required fields are filled
- Ensure server is running

---

## ✅ CHECKLIST

- [x] SQL tables created (database.sql)
- [x] Package.json updated with mysql2
- [x] Server.js configured with MySQL pool
- [x] Login APIs implemented
- [x] Session management APIs created
- [x] Learning Resources page created
- [x] Placement Training page created
- [x] All navbars updated with new pages
- [x] Create Session form accepts speaker name
- [x] Create Session form submits to API
- [x] Event View loading sessions dynamically
- [x] Responsive design implemented
- [x] GFG green theme applied consistently

---

## 📞 NEXT STEPS (Optional Enhancements)

1. **Authentication:**
   - Implement JWT tokens
   - Add login page
   - Session persistence

2. **Features:**
   - Student registration for sessions
   - Session ratings and reviews
   - User profiles
   - Email notifications

3. **Admin Panel:**
   - Manage users
   - Analytics
   - Session reports

4. **Security:**
   - Password hashing with bcrypt
   - Input validation
   - SQL injection prevention (already using prepared statements)
   - HTTPS/SSL

---

Generated: March 16, 2024
Version: 1.0
