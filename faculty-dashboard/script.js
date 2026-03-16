// Faculty Dashboard Script

(function () {
  const sessionsContent = document.getElementById('sessionsContent');
  const loadingState = document.getElementById('loadingState');
  const emptyState = document.getElementById('emptyState');
  const errorState = document.getElementById('errorState');
  const errorMessage = document.getElementById('errorMessage');
  const logoutBtn = document.getElementById('logoutBtn');
  const userNameEl = document.getElementById('userName');
  const userEmailEl = document.getElementById('userEmail');

  // Load faculty data from localStorage
  function loadFacultyData() {
    const facultyData = localStorage.getItem('faculty');
    const role = localStorage.getItem('role');

    if (!facultyData || role !== 'faculty') {
      // Redirect to login if not logged in as faculty
      window.location.href = '/login/faculty.html';
      return null;
    }

    try {
      return JSON.parse(facultyData);
    } catch (err) {
      console.error('Error parsing faculty data:', err);
      window.location.href = '/login/faculty.html';
      return null;
    }
  }

  // Initialize faculty info
  const faculty = loadFacultyData();
  if (faculty) {
    userNameEl.textContent = faculty.name || 'Faculty';
    userEmailEl.textContent = faculty.email || 'faculty@rit.edu';
  }

  // Load sessions
  async function loadSessions() {
    try {
      loadingState.style.display = 'block';
      sessionsContent.innerHTML = '';
      errorState.style.display = 'none';
      emptyState.style.display = 'none';

      const response = await fetch('/api/sessions');
      if (!response.ok) {
        throw new Error('Failed to load sessions');
      }

      const sessions = await response.json();

      // Filter sessions created by this faculty member
      const mySessionsIds = sessions
        .filter(s => s.created_by === faculty.id)
        .map(s => s.id);

      if (mySessionsIds.length === 0) {
        loadingState.style.display = 'none';
        emptyState.style.display = 'block';
        return;
      }

      // Load registrations for each session
      const allSessionsWithRegistrations = await Promise.all(
        mySessionsIds.map(async (sessionId) => {
          try {
            const regResponse = await fetch(`/api/session-registrations/${sessionId}`);
            if (regResponse.ok) {
              return await regResponse.json();
            }
            return null;
          } catch (err) {
            console.error(`Error loading registrations for session ${sessionId}:`, err);
            return null;
          }
        })
      );

      loadingState.style.display = 'none';

      if (allSessionsWithRegistrations.length > 0) {
        renderSessions(allSessionsWithRegistrations);
      } else {
        emptyState.style.display = 'block';
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
      loadingState.style.display = 'none';
      errorState.style.display = 'block';
      errorMessage.textContent = error.message || 'Failed to load sessions';
    }
  }

  // Render sessions
  function renderSessions(sessionsData) {
    sessionsContent.innerHTML = '';

    sessionsData.forEach((data) => {
      if (!data || !data.session) return;

      const session = data.session;
      const registrations = data.registrations || [];
      const registrationCount = data.registration_count || 0;

      const sessionCard = document.createElement('div');
      sessionCard.className = 'session-card';

      const sessionDateTime = new Date(`${session.date}T${session.time}`);
      const dateStr = sessionDateTime.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      const timeStr = sessionDateTime.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });

      let registrationsHTML = '';
      if (registrations.length > 0) {
        registrationsHTML = `
          <div class="registrations-section">
            <div class="registrations-header">Registered Students (${registrationCount})</div>
            <table class="registrations-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Registered On</th>
                </tr>
              </thead>
              <tbody>
                ${registrations
                  .map((reg) => {
                    const regDate = new Date(reg.registered_at);
                    const regDateStr = regDate.toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    });
                    return `
                      <tr>
                        <td><span class="student-name">${escapeHtml(reg.student_name)}</span></td>
                        <td><span class="student-email">${escapeHtml(reg.student_email)}</span></td>
                        <td>${escapeHtml(reg.department || 'N/A')}</td>
                        <td>${reg.year || 'N/A'}</td>
                        <td>${regDateStr}</td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        `;
      } else {
        registrationsHTML = `
          <div class="registrations-section">
            <div class="no-registrations">No registrations yet for this session</div>
          </div>
        `;
      }

      sessionCard.innerHTML = `
        <div class="session-header">
          <div>
            <div class="session-title">${escapeHtml(session.session_title)}</div>
            <div class="session-speaker">Speaker: ${escapeHtml(session.speaker_name)}</div>
            <div class="session-datetime">
              📅 ${dateStr} at ${timeStr}
            </div>
          </div>
          <span class="registration-badge">${registrationCount} registrations</span>
        </div>
        <div>
          <p><strong>Description:</strong> ${escapeHtml(session.description || 'No description')}</p>
        </div>
        ${registrationsHTML}
      `;

      sessionsContent.appendChild(sessionCard);
    });
  }

  // Utility function to escape HTML
  function escapeHtml(text) {
    if (!text) return '';
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
  }

  // Logout
  logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Are you sure you want to logout?')) {
      logout();
    }
  });

  // Initial load
  loadSessions();
})();
