const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_PATH = path.join(__dirname, "data.json");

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

app.use(express.static(__dirname));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

