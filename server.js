const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_PATH = path.join(__dirname, "data.json");

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "Muthu@2006",
  database: process.env.DB_NAME || "project",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

app.use(cors());
app.use(express.json());

function readDb() {
  try {
    const raw = fs.readFileSync(DATA_PATH, "utf8");
    return JSON.parse(raw);
  } catch (e) {
    return { communities: [], events: [], registrations: [] };
  }
}

function writeDb(db) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(db, null, 2), "utf8");
}

app.get("/api/communities", (req, res) => {
  const db = readDb();
  res.json(db.communities || []);
});

app.post("/api/communities/:id/follow", (req, res) => {
  const db = readDb();
  const { id } = req.params;
  const community = (db.communities || []).find((c) => c.id === id);
  if (!community) return res.status(404).json({ error: "Community not found" });
  res.json({ ok: true });
});

app.get("/api/events", (req, res) => {
  const db = readDb();
  res.json(db.events || []);
});

app.get("/api/events/:id", (req, res) => {
  const db = readDb();
  const ev = (db.events || []).find((e) => e.id === req.params.id);
  if (!ev) return res.status(404).json({ error: "Event not found" });
  res.json(ev);
});

app.post("/api/events/:id/register", (req, res) => {
  const db = readDb();
  const { id } = req.params;
  const ev = (db.events || []).find((e) => e.id === id);
  if (!ev) return res.status(404).json({ error: "Event not found" });

  ev.registrations = (ev.registrations || 0) + 1;
  db.registrations = db.registrations || [];
  db.registrations.push({
    id: `reg-${Date.now()}`,
    eventId: id,
    createdAt: new Date().toISOString(),
  });

  writeDb(db);
  res.json({ ok: true, registrations: ev.registrations });
});

app.post("/api/events", (req, res) => {
  const db = readDb();
  const body = req.body || {};

  if (!body.title || !body.description || !body.date || !body.startTime || !body.location) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const id = `event-${Date.now()}`;
  const newEvent = {
    id,
    title: body.title,
    dateLabel: body.dateLabel || body.date,
    start: null,
    end: null,
    locationLabel: body.location,
    locationType: body.format || "campus",
    status: "upcoming",
    host: body.host || "Faculty",
    department: body.department || "",
    duration: body.duration || "",
    shortMeta: `${body.sessionType || "Session"} · ${body.department || "Department"}`,
    registrations: 0,
    summary: body.description,
    agenda: body.agenda || [],
    audience: body.audience || "",
    requirements: body.requirements || "",
  };

  db.events = db.events || [];
  db.events.unshift(newEvent);
  writeDb(db);

  res.status(201).json(newEvent);
});

// ============================================
// NEW API ROUTES - AUTHENTICATION & SESSIONS
// ============================================

// POST /api/login/student - Student Login
app.post("/api/login/student", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required" });
    }

    const connection = await pool.getConnection();
    const [rows] = await connection.execute(
      "SELECT id, name, email, department, year FROM students WHERE email = ? AND password = ?",
      [email, password]
    );
    connection.release();

    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const student = rows[0];
    res.json({
      success: true,
      role: "student",
      user: student,
      message: "Login successful",
    });
  } catch (error) {
    console.error("Student login error:", error);
    res.status(500).json({ error: "Server error during login" });
  }
});

// POST /api/login/faculty - Faculty Login
app.post("/api/login/faculty", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required" });
    }

    const connection = await pool.getConnection();
    const [rows] = await connection.execute(
      "SELECT id, name, email, role FROM faculty WHERE email = ? AND password = ?",
      [email, password]
    );
    connection.release();

    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const faculty = rows[0];
    res.json({
      success: true,
      role: "faculty",
      user: faculty,
      message: "Login successful",
    });
  } catch (error) {
    console.error("Faculty login error:", error);
    res.status(500).json({ error: "Server error during login" });
  }
});

// GET /api/sessions - Get all sessions
app.get("/api/sessions", async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [sessions] = await connection.execute(
      `SELECT s.id, s.session_title, s.speaker_name, s.date, s.time, 
              s.description, s.created_by, s.created_at, f.name as faculty_name
       FROM sessions s
       LEFT JOIN faculty f ON s.created_by = f.id
       ORDER BY s.date DESC, s.time DESC`
    );
    connection.release();

    res.json(sessions || []);
  } catch (error) {
    console.error("Get sessions error:", error);
    res.status(500).json({ error: "Server error fetching sessions" });
  }
});

// GET /api/sessions/:id - Get single session
app.get("/api/sessions/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();
    const [rows] = await connection.execute(
      `SELECT s.id, s.session_title, s.speaker_name, s.date, s.time,
              s.description, s.created_by, s.created_at, f.name as faculty_name
       FROM sessions s
       LEFT JOIN faculty f ON s.created_by = f.id
       WHERE s.id = ?`,
      [id]
    );
    connection.release();

    if (rows.length === 0) {
      return res.status(404).json({ error: "Session not found" });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error("Get session error:", error);
    res.status(500).json({ error: "Server error fetching session" });
  }
});

// POST /api/sessions - Create new session
app.post("/api/sessions", async (req, res) => {
  try {
    const { session_title, speaker_name, date, time, description, created_by } = req.body;

    if (!session_title || !speaker_name || !date || !time) {
      return res
        .status(400)
        .json({ error: "Missing required fields: session_title, speaker_name, date, time" });
    }

    const connection = await pool.getConnection();
    const [result] = await connection.execute(
      `INSERT INTO sessions (session_title, speaker_name, date, time, description, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [session_title, speaker_name, date, time, description || "", created_by || null]
    );
    connection.release();

    res.status(201).json({
      success: true,
      id: result.insertId,
      message: "Session created successfully",
    });
  } catch (error) {
    console.error("Create session error:", error);
    res.status(500).json({ error: "Server error creating session" });
  }
});

// POST /api/register-session - Register student for a session
app.post("/api/register-session", async (req, res) => {
  try {
    const { session_id, student_name, student_email, department, year } = req.body;

    if (!session_id || !student_name || !student_email) {
      return res.status(400).json({
        error: "Missing required fields: session_id, student_name, student_email",
      });
    }

    const connection = await pool.getConnection();

    // Check if session exists
    const [sessionRows] = await connection.execute(
      "SELECT id FROM sessions WHERE id = ?",
      [session_id]
    );

    if (sessionRows.length === 0) {
      connection.release();
      return res.status(404).json({ error: "Session not found" });
    }

    // Insert registration
    const [result] = await connection.execute(
      `INSERT INTO registrations (session_id, student_name, student_email, department, year)
       VALUES (?, ?, ?, ?, ?)`,
      [session_id, student_name, student_email, department || null, year || null]
    );

    connection.release();

    res.status(201).json({
      success: true,
      id: result.insertId,
      message: "Registered successfully for the session",
    });
  } catch (error) {
    console.error("Register session error:", error);
    res.status(500).json({ error: "Server error registering for session" });
  }
});

// GET /api/session-registrations/:id - Get registrations for a session
app.get("/api/session-registrations/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();

    // Get session details and registration count
    const [sessionRows] = await connection.execute(
      "SELECT id, session_title, date, time, created_by FROM sessions WHERE id = ?",
      [id]
    );

    if (sessionRows.length === 0) {
      connection.release();
      return res.status(404).json({ error: "Session not found" });
    }

    // Get all registrations for this session
    const [registrations] = await connection.execute(
      `SELECT id, student_name, student_email, department, year, registered_at
       FROM registrations
       WHERE session_id = ?
       ORDER BY registered_at DESC`,
      [id]
    );

    connection.release();

    res.json({
      session: sessionRows[0],
      registrations,
      registration_count: registrations.length,
    });
  } catch (error) {
    console.error("Get registrations error:", error);
    res.status(500).json({ error: "Server error fetching registrations" });
  }
});

// ============================================
// ORIGINAL API ROUTES - KEEP EXISTING FUNCTIONALITY
// ============================================

app.use(express.static(__dirname));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

