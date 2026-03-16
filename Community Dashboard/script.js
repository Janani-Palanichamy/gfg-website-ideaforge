// Role-based nav toggle + dynamic communities and sessions from backend.

(function () {
  const body = document.body;
  const navToggle = document.getElementById("navToggle");
  const rolePill = document.querySelector(".role-pill");
  const tabs = document.querySelectorAll(".panel-tab");
  const grid = document.querySelector(".community-grid");
  const sessionsGrid = document.getElementById("sessionsGrid");
  const modal = document.getElementById("registrationModal");
  const closeBtn = document.getElementById("closeModal");
  const cancelBtn = document.getElementById("cancelReg");
  const registrationForm = document.getElementById("registrationForm");
  const formStatus = document.getElementById("formStatus");

  const API_BASE = window.location.origin.replace(/\/$/, "");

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

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const tabName = tab.getAttribute("data-tab");
      
      // Update active tab
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      
      // Show corresponding content
      const communityView = document.getElementById("communities-view");
      const sessionsView = document.getElementById("sessions-view");
      
      if (tabName === "sessions") {
        communityView.classList.remove("active");
        sessionsView.classList.add("active");
        loadSessions();
      } else {
        sessionsView.classList.remove("active");
        communityView.classList.add("active");
      }
    });
  });

  // Modal management
  function openModal(sessionId, sessionTitle) {
    document.getElementById("sessionId").value = sessionId;
    document.getElementById("sessionTitle").value = sessionTitle;
    document.getElementById("regName").value = "";
    document.getElementById("regEmail").value = "";
    document.getElementById("regDept").value = "";
    document.getElementById("regYear").value = "";
    formStatus.className = "";
    formStatus.textContent = "";
    modal.classList.add("active");
  }

  function closeModal() {
    modal.classList.remove("active");
    registrationForm.reset();
  }

  closeBtn.addEventListener("click", closeModal);
  cancelBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Registration form submission
  registrationForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    formStatus.className = "";
    formStatus.textContent = "";

    const sessionId = document.getElementById("sessionId").value;
    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const department = document.getElementById("regDept").value.trim();
    const year = document.getElementById("regYear").value;

    if (!name || !email || !department || !year) {
      formStatus.className = "form-status error";
      formStatus.textContent = "Please fill in all fields";
      return;
    }

    try {
      const response = await fetch("/api/register-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session_id: sessionId,
          student_name: name,
          student_email: email,
          department,
          year: parseInt(year),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Registration failed");
      }

      formStatus.className = "form-status success";
      formStatus.textContent = "✓ Successfully registered for the session!";
      
      setTimeout(() => {
        closeModal();
      }, 1500);
    } catch (error) {
      formStatus.className = "form-status error";
      formStatus.textContent = "✗ " + error.message;
    }
  });

  function rolePillClass(role) {
    if (role === "faculty") return "community-pill-faculty";
    if (role === "student") return "community-pill-student";
    if (role === "mixed") return "community-pill-mixed";
    if (role === "services") return "community-pill-services";
    return "";
  }

  function avatarClass(role) {
    if (role === "faculty") return "community-avatar-blue";
    if (role === "student") return "community-avatar-green";
    if (role === "mixed") return "community-avatar-purple";
    if (role === "services") return "community-avatar-amber";
    return "community-avatar-blue";
  }

  // Load communities
  async function loadCommunities() {
    if (!grid) return;
    try {
      const res = await fetch(`${API_BASE}/api/communities`);
      if (!res.ok) throw new Error("failed");
      const items = await res.json();
      grid.innerHTML = "";

      items.forEach((c) => {
        const card = document.createElement("article");
        card.className = "community-card";
        card.innerHTML = `
          <div class="community-header">
            <div class="community-avatar ${avatarClass(c.role)}">${(c.name || "C").slice(0, 2).toUpperCase()}</div>
            <div class="community-title-group">
              <h3 class="community-title">${c.name}</h3>
              <p class="community-meta">
                ${c.role === "faculty" ? "Faculty‑led" : c.role === "student" ? "Student‑led" : c.role === "services" ? "Career services" : "Mixed"} ·
                ${c.department || "Campus"} · ${c.members ?? 0} members
              </p>
            </div>
            <span class="community-pill ${rolePillClass(c.role)}">${c.role === "services" ? "Services" : (c.role || "Community")}</span>
          </div>
          <p class="community-description">${c.summary || ""}</p>
          <div class="community-footer">
            <span class="community-activity">${c.activity || ""}</span>
            <button class="btn btn-primary btn-small" data-community-id="${c.id}">Open community</button>
          </div>
        `;
        grid.appendChild(card);
      });

      grid.addEventListener("click", async (e) => {
        const btn = e.target.closest("button[data-community-id]");
        if (!btn) return;
        const id = btn.getAttribute("data-community-id");
        try {
          await fetch(`${API_BASE}/api/communities/${id}/follow`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
          });
          btn.textContent = "Following";
        } catch {
          btn.textContent = "Try again";
        }
      });
    } catch (e) {
      console.error("Failed to load communities", e);
    }
  }

  // Load sessions
  async function loadSessions() {
    if (!sessionsGrid) return;
    try {
      sessionsGrid.innerHTML = '<p style="text-align: center; padding: 40px; color: #9ca3af;">Loading sessions...</p>';
      
      const res = await fetch(`${API_BASE}/api/sessions`);
      if (!res.ok) throw new Error("Failed to load sessions");
      const sessions = await res.json();
      
      if (!Array.isArray(sessions) || sessions.length === 0) {
        sessionsGrid.innerHTML = `
          <div style="text-align: center; padding: 40px; color: #9ca3af;">
            <p>No sessions available yet</p>
          </div>
        `;
        return;
      }

      sessionsGrid.innerHTML = "";

      sessions.forEach((session) => {
        const card = document.createElement("article");
        card.className = "session-card";
        
        // Format date and time
        const sessionDate = new Date(`${session.date}T${session.time}`);
        const dateStr = sessionDate.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        });
        const timeStr = sessionDate.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        });

        card.innerHTML = `
          <div class="session-header">
            <div>
              <h3 class="session-title">${escapeHtml(session.session_title)}</h3>
              <p class="session-meta">Speaker: ${escapeHtml(session.speaker_name)}</p>
              <p class="session-datetime">📅 ${dateStr} at ${timeStr}</p>
            </div>
            <span class="session-badge">Session</span>
          </div>
          <p class="session-description">${escapeHtml(session.description || "No description provided")}</p>
          <div class="session-footer">
            <span class="session-registrations-count">ID: ${session.id}</span>
            <button class="btn btn-primary btn-small" data-session-id="${session.id}" data-session-title="${escapeHtml(session.session_title)}">Register</button>
          </div>
        `;
        sessionsGrid.appendChild(card);
      });

      // Add registration button listeners
      sessionsGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-session-id]");
        if (!btn) return;
        const sessionId = btn.getAttribute("data-session-id");
        const sessionTitle = btn.getAttribute("data-session-title");
        openModal(sessionId, sessionTitle);
      });
    } catch (e) {
      console.error("Failed to load sessions", e);
      sessionsGrid.innerHTML = `
        <div style="text-align: center; padding: 40px; color: #fb923c;">
          <p>Failed to load sessions. Please try again.</p>
        </div>
      `;
    }
  }

  // Utility function to escape HTML
  function escapeHtml(text) {
    if (!text) return "";
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
  }

  loadCommunities();
})();


