// Role-based nav toggle + simple event selection & tab state.

(function () {
  const body = document.body;
  const navToggle = document.getElementById("navToggle");
  const rolePill = document.querySelector(".role-pill");
  const tabs = document.querySelectorAll(".events-tab");
  const cards = document.querySelectorAll(".event-card");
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

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
    });
  });

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      cards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");

      if (!detailTitle || !detailMeta || !detailDescription) return;

      const title = card.querySelector(".event-title")?.textContent?.trim();
      const meta = card.querySelector(".event-meta")?.textContent?.trim();
      const date = card.querySelector(".event-date")?.textContent?.trim();
      const location = card.querySelector(".event-location")?.textContent?.trim();

      if (title) detailTitle.textContent = title;
      if (meta && date && location) detailMeta.textContent = `${date} · ${location} · ${meta}`;
    });
  });
})();

