// Role toggle + CTA navigation for About page.

(function () {
  const body = document.body;
  const rolePill = document.querySelector(".role-pill");
  const eventsBtn = document.querySelector(".about-cta-events");
  const createBtn = document.querySelector(".about-cta-create");
  const studentOpenBtn = document.querySelector(".about-role-students .about-role-btn");
  const facultyStartBtn = document.querySelector(".about-role-faculty .about-role-btn");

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

  if (eventsBtn) {
    eventsBtn.addEventListener("click", () => go("../Event View/index.html"));
  }
  if (createBtn) {
    createBtn.addEventListener("click", () => go("../create session/index.html"));
  }
  if (studentOpenBtn) {
    studentOpenBtn.addEventListener("click", () => go("../Event View/index.html"));
  }
  if (facultyStartBtn) {
    facultyStartBtn.addEventListener("click", () => go("../create session/index.html"));
  }
})();


