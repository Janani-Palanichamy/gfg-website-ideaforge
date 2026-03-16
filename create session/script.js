// Simple faculty-focused behavior: role toggle demo, validation + live preview.

(function () {
  const body = document.body;
  const navToggle = document.getElementById("navToggle");
  const rolePill = document.querySelector(".role-pill");
  const form = document.getElementById("createSessionForm");
  const statusEl = document.getElementById("formStatus");
  const saveDraftBtn = document.getElementById("saveDraftBtn");

  const previewTitle = document.getElementById("previewTitle");
  const previewMeta = document.getElementById("previewMeta");
  const previewDescription = document.getElementById("previewDescription");
  const previewDate = document.getElementById("previewDate");
  const previewCapacity = document.getElementById("previewCapacity");
  const previewRegistration = document.getElementById("previewRegistration");

  const titleInput = document.getElementById("title");
  const speakerNameInput = document.getElementById("speakerName");
  const descriptionInput = document.getElementById("description");
  const typeSelect = document.getElementById("type");
  const deptInput = document.getElementById("department");
  const dateInput = document.getElementById("date");
  const startTimeInput = document.getElementById("startTime");
  const locationInput = document.getElementById("location");
  const capacityInput = document.getElementById("capacity");

  if (navToggle) {
    navToggle.addEventListener("click", () => {
      body.classList.toggle("nav-open");
    });
  }

  if (rolePill) {
    rolePill.addEventListener("click", () => {
      const isFaculty = body.classList.contains("role-faculty");

      if (isFaculty) {
        body.classList.remove("role-faculty");
        body.classList.add("role-student");
        rolePill.textContent = "Student";
        rolePill.classList.remove("role-pill-faculty");
        rolePill.classList.add("role-pill-student");
      } else {
        body.classList.remove("role-student");
        body.classList.add("role-faculty");
        rolePill.textContent = "Faculty";
        rolePill.classList.remove("role-pill-student");
        rolePill.classList.add("role-pill-faculty");
      }
    });
  }

  function buildDatePreview() {
    if (!dateInput?.value) return "Date TBD · Time TBD";

    const date = new Date(dateInput.value);
    const opts = { weekday: "short", month: "short", day: "numeric" };
    const dateStr = date.toLocaleDateString(undefined, opts);

    let timeStr = "Time TBD";
    if (startTimeInput?.value) {
      const [h, m] = startTimeInput.value.split(":");
      const d = new Date();
      d.setHours(h, m || "00");
      timeStr = d.toLocaleTimeString(undefined, {
        hour: "numeric",
        minute: "2-digit",
      });
    }

    return `${dateStr} · ${timeStr}`;
  }

  function buildMetaPreview() {
    const type = typeSelect?.value || "Format TBD";
    const location = locationInput?.value || "Location / link TBD";
    const dept = deptInput?.value || "Department";
    return `${type} · ${location} · ${dept}`;
  }

  function buildCapacityPreview() {
    const val = capacityInput?.value;
    if (!val) return "Capacity: not set";
    return `Capacity: ${val} seats`;
  }

  function buildRegistrationPreview() {
    const reg = document.querySelector('input[name="registration"]:checked');
    const value = reg ? reg.value : "Required";
    return `Registration: ${value}`;
  }

  function updatePreview() {
    if (previewTitle && titleInput) {
      previewTitle.textContent =
        titleInput.value.trim() || "Your session title will appear here";
    }
    if (previewDescription && descriptionInput) {
      previewDescription.textContent =
        descriptionInput.value.trim() ||
        "Use the description field to quickly tell students why this session matters, what they’ll learn, and how to prepare.";
    }
    if (previewMeta) previewMeta.textContent = buildMetaPreview();
    if (previewDate) previewDate.textContent = buildDatePreview();
    if (previewCapacity) previewCapacity.textContent = buildCapacityPreview();
    if (previewRegistration) previewRegistration.textContent = buildRegistrationPreview();
  }

  [
    titleInput,
    descriptionInput,
    typeSelect,
    deptInput,
    dateInput,
    startTimeInput,
    locationInput,
    capacityInput,
  ].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", updatePreview);
    el.addEventListener("change", updatePreview);
  });

  document.querySelectorAll('input[name="registration"]').forEach((el) => {
    el.addEventListener("change", updatePreview);
  });

  updatePreview();

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (statusEl) statusEl.textContent = "";

      const requiredFields = [titleInput, speakerNameInput, descriptionInput, typeSelect, dateInput, startTimeInput, locationInput];
      let valid = true;

      requiredFields.forEach((field) => {
        if (!field) return;
        if (!field.value) {
          valid = false;
          field.classList.add("form-input-error");
        } else {
          field.classList.remove("form-input-error");
        }
      });

      if (!valid) {
        if (statusEl) {
          statusEl.textContent = "Please fill in all required fields before publishing.";
          statusEl.style.color = "#f97316";
        }
        return;
      }

      // Get faculty ID from localStorage or use default
      let facultyId = 1; // Default fallback
      const facultyData = localStorage.getItem('faculty');
      if (facultyData) {
        try {
          const faculty = JSON.parse(facultyData);
          facultyId = faculty.id || 1;
        } catch (err) {
          console.error('Error parsing faculty data:', err);
        }
      }

      // Submit to backend API with only required fields
      const sessionData = {
        session_title: titleInput.value.trim(),
        speaker_name: speakerNameInput.value.trim(),
        date: dateInput.value,
        time: startTimeInput.value,
        description: descriptionInput.value.trim(),
        created_by: facultyId,
      };

      try {
        const response = await fetch("/api/sessions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(sessionData),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Failed to create session");
        }

        if (statusEl) {
          statusEl.textContent = "✓ Session published successfully! Sessions are now visible to all students.";
          statusEl.style.color = "#2f8d46";
        }

        // Reset form
        setTimeout(() => {
          form.reset();
          updatePreview();
        }, 1500);
      } catch (error) {
        console.error("Error submitting form:", error);
        if (statusEl) {
          statusEl.textContent = "✗ " + error.message;
          statusEl.style.color = "#f97316";
        }
      }
    });
  }

  if (saveDraftBtn) {
    saveDraftBtn.addEventListener("click", () => {
      if (statusEl) {
        statusEl.textContent = "Draft saved locally (mock).";
        statusEl.style.color = "#a5b4fc";
      }
    });
  }
})();

