// Role toggle + navigation shortcuts for Desktop-1.

(function () {
  const body = document.body;
  const rolePill = document.querySelector(".role-pill");
  const browseEventsBtn = document.querySelector(".hero-btn-cta");
  const joinCommunityBtn = document.querySelector(".hero-btn-secondary");
  const weekEventsBtn = document.querySelector(".highlight-actions .btn-primary");
  const previewDashboardBtn = document.querySelector(".highlight-actions .btn-ghost");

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

  function go(path) {
    window.location.href = path;
  }

  if (browseEventsBtn) {
    browseEventsBtn.addEventListener("click", () => {
      go("../Event View/index.html");
    });
  }

  if (joinCommunityBtn) {
    joinCommunityBtn.addEventListener("click", () => {
      go("../Community Dashboard/index.html");
    });
  }

  if (weekEventsBtn) {
    weekEventsBtn.addEventListener("click", () => {
      go("../Event View/index.html");
    });
  }

  if (previewDashboardBtn) {
    previewDashboardBtn.addEventListener("click", () => {
      go("../Community Dashboard/index.html");
    });
  }
})();


