// Role-based nav toggle + dynamic communities from backend.

(function () {
  const body = document.body;
  const navToggle = document.getElementById("navToggle");
  const rolePill = document.querySelector(".role-pill");
  const tabs = document.querySelectorAll(".panel-tab");
  const grid = document.querySelector(".community-grid");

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
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
    });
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

  loadCommunities();
})();


