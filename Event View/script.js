// Role-based nav toggle + dynamic session loading from database + event selection & tab state.

(function () {
  const body = document.body;
  const navToggle = document.getElementById("navToggle");
  const rolePill = document.querySelector(".role-pill");
  const tabs = document.querySelectorAll(".events-tab");
  const eventsList = document.getElementById("eventsList");
  const detailTitle = document.querySelector(".event-detail-title");
  const detailMeta = document.querySelector(".event-detail-meta");
  const detailDescription = document.querySelector(".event-detail-description");

  if (navToggle) {
    navToggle.addEventListener("click", () => {
      body.classList.toggle("nav-open");
    });
  }

  if (rolePill) {
    rolePill.addEventListener("click", () => {
      const isStudent = body.classList.contains("role-student");

      if (isStudent) {
        body.classList.remove("role-student");
        body.classList.add("role-faculty");
        rolePill.textContent = "Faculty";
        rolePill.classList.remove("role-pill-student");
        rolePill.classList.add("role-pill-faculty");
      } else {
        body.classList.remove("role-faculty");
        body.classList.add("role-student");
        rolePill.textContent = "Student";
        rolePill.classList.remove("role-pill-faculty");
        rolePill.classList.add("role-pill-student");
      }
    });
  }

  // Load sessions from database
  async function loadSessions() {
    try {
      const response = await fetch("/api/sessions");
      if (!response.ok) throw new Error("Failed to load sessions");

      const sessions = await response.json();
      renderSessions(sessions);
    } catch (error) {
      console.error("Error loading sessions:", error);
      if (eventsList) {
        eventsList.innerHTML =
          '<p style="padding: 20px; color: #666;">Unable to load sessions. Please try again later.</p>';
      }
    }
  }

  // Format date for display
  function formatDate(dateStr) {
    const date = new Date(dateStr + "T00:00:00");
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    } else {
      const opts = { weekday: "short", month: "short", day: "numeric" };
      return date.toLocaleDateString(undefined, opts);
    }
  }

  // Format time for display
  function formatTime(timeStr) {
    const [h, m] = timeStr.split(":");
    const date = new Date();
    date.setHours(h, m || "00");
    return date.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
  }

  // Render sessions as cards
  function renderSessions(sessions) {
    if (!eventsList) return;

    eventsList.innerHTML = "";

    if (sessions.length === 0) {
      eventsList.innerHTML = '<p style="padding: 20px; color: #666;">No sessions available at this time.</p>';
      return;
    }

    sessions.forEach((session, index) => {
      const article = document.createElement("article");
      article.className = "event-card" + (index === 0 ? " active" : "");
      article.dataset.eventId = session.id;

      const dateStr = formatDate(session.date);
      const timeStr = formatTime(session.time);

      article.innerHTML = `
        <div class="event-card-header">
          <div class="event-time-group">
            <span class="event-date">${dateStr} · ${timeStr}</span>
            <span class="event-location event-location-online">Faculty Session</span>
          </div>
          <span class="event-status event-status-upcoming">Upcoming</span>
        </div>
        <h3 class="event-title">${session.session_title || "Untitled Session"}</h3>
        <p class="event-meta">
          Hosted by ${session.faculty_name || "Faculty"} · 60 min
        </p>
        <div class="event-footer">
          <span class="event-attendance">Registration open</span>
          <button class="btn btn-primary btn-small">View details</button>
        </div>
      `;

      article.addEventListener("click", () => {
        document.querySelectorAll(".event-card").forEach((c) => c.classList.remove("active"));
        article.classList.add("active");

        if (detailTitle) detailTitle.textContent = session.session_title || "Untitled Session";
        if (detailMeta) {
          detailMeta.textContent = `${dateStr} · ${timeStr} · Hosted by ${session.faculty_name || "Faculty"}`;
        }
        if (detailDescription) {
          detailDescription.textContent = session.description || "No description provided.";
        }
      });

      eventsList.appendChild(article);
    });

    // Click first event by default
    const firstCard = eventsList.querySelector(".event-card.active");
    if (firstCard) firstCard.click();
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
    });
  });

  // Load sessions on page load
  loadSessions();
})();

