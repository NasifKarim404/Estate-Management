const storageKey = 'estate-management-system-data';

const initialData = {
  issues: [
    {
      title: 'Lobby light flickers',
      category: 'Electrical',
      description: 'The main lobby light flickers during the evening.',
      status: 'Open',
      date: '2026-04-18',
    },
    {
      title: 'Gym equipment maintenance',
      category: 'Maintenance',
      description: 'Treadmill display panel not responding.',
      status: 'In Progress',
      date: '2026-04-15',
    },
    {
      title: 'Swimming pool heater',
      category: 'Facility',
      description: 'The pool heater needs inspection.',
      status: 'Resolved',
      date: '2026-04-10',
    },
  ],
  bookings: [
    {
      facility: 'Conference Room A',
      date: '2026-04-21',
      time: '10:00',
      duration: '2 hours',
      status: 'Confirmed',
    },
    {
      facility: 'Community Hall',
      date: '2026-04-22',
      time: '16:00',
      duration: '1.5 hours',
      status: 'Pending',
    },
  ],
};

function loadData() {
  const stored = localStorage.getItem(storageKey);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (err) {
      console.warn('Invalid stored data, resetting.');
    }
  }
  localStorage.setItem(storageKey, JSON.stringify(initialData));
  return structuredClone(initialData);
}

function saveData(data) {
  localStorage.setItem(storageKey, JSON.stringify(data));
}

function showAlert(message, type = 'success') {
  const alertPlaceholder = document.getElementById('alertPlaceholder');
  if (!alertPlaceholder) return;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show rounded-4 shadow-sm" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
  alertPlaceholder.append(wrapper);
  window.setTimeout(() => {
    const alert = bootstrap.Alert.getOrCreateInstance(wrapper.querySelector('.alert'));
    alert.close();
  }, 5000);
}

function renderIssuesTable(issues) {
  const tableBody = document.getElementById('issuesTableBody');
  if (!tableBody) return;
  tableBody.innerHTML = issues
    .map((issue, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${issue.title}</td>
        <td>${issue.category}</td>
        <td>${issue.description}</td>
        <td>
          <span class="status-dot status-${issue.status.toLowerCase().replace(' ', '-')}"></span>
          <span class="badge ${issue.status === 'Open' ? 'badge-open' : issue.status === 'In Progress' ? 'badge-in-progress' : 'badge-resolved'}">
            ${issue.status}
          </span>
        </td>
        <td>${issue.date}</td>
      </tr>
    `)
    .join('');
}

function renderBookingsTable(bookings) {
  const tableBody = document.getElementById('bookingsTableBody');
  if (!tableBody) return;
  tableBody.innerHTML = bookings
    .map((booking, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${booking.facility}</td>
        <td>${booking.date}</td>
        <td>${booking.time}</td>
        <td>${booking.duration}</td>
        <td>${booking.status}</td>
      </tr>
    `)
    .join('');
}

function renderAdminTables(data) {
  const issuesBody = document.getElementById('adminIssuesBody');
  const bookingsBody = document.getElementById('adminBookingsBody');
  if (issuesBody) {
    issuesBody.innerHTML = data.issues
      .map(
        (issue, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${issue.title}</td>
          <td>${issue.category}</td>
          <td>${issue.status}</td>
          <td>${issue.date}</td>
          <td>
            <button class="btn btn-outline-primary btn-sm" disabled>Review</button>
          </td>
        </tr>
      `
      )
      .join('');
  }

  if (bookingsBody) {
    bookingsBody.innerHTML = data.bookings
      .map(
        (booking, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${booking.facility}</td>
          <td>${booking.date}</td>
          <td>${booking.time}</td>
          <td>${booking.duration}</td>
          <td>${booking.status}</td>
          <td>
            <button class="btn btn-outline-secondary btn-sm" disabled>Manage</button>
          </td>
        </tr>
      `
      )
      .join('');
  }
}

function attachLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const username = document.getElementById('usernameInput').value.trim();
    const password = document.getElementById('passwordInput').value.trim();
    if (!username || !password) {
      showAlert('Please enter both username and password.', 'danger');
      return;
    }
    window.location.href = 'dashboard.html';
  });
}

function attachReportForm(data) {
  const form = document.getElementById('reportForm');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = document.getElementById('issueTitle').value.trim();
    const category = document.getElementById('issueCategory').value;
    const description = document.getElementById('issueDescription').value.trim();
    if (!title || !description || !category) {
      showAlert('Please complete all fields before submitting.', 'danger');
      return;
    }
    const newIssue = {
      title,
      category,
      description,
      status: 'Open',
      date: new Date().toISOString().slice(0, 10),
    };
    data.issues.unshift(newIssue);
    saveData(data);
    form.reset();
    showAlert('Issue submitted successfully! It will appear in View Issues.', 'success');
  });
}

function attachBookingForm(data) {
  const form = document.getElementById('bookingForm');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const facility = document.getElementById('facilitySelect').value;
    const date = document.getElementById('bookingDate').value;
    const time = document.getElementById('bookingTime').value;
    const duration = document.getElementById('bookingDuration').value;
    if (!facility || !date || !time || !duration) {
      showAlert('Please complete all booking details.', 'danger');
      return;
    }
    const newBooking = {
      facility,
      date,
      time,
      duration,
      status: 'Pending',
    };
    data.bookings.unshift(newBooking);
    saveData(data);
    form.reset();
    showAlert('Booking request created! Admin review is pending.', 'success');
  });
}

function highlightActiveLink() {
  const page = document.body.dataset.page;
  const links = document.querySelectorAll('.sidebar .nav-link');
  links.forEach((link) => {
    if (link.getAttribute('href')?.includes(`${page}.html`)) {
      link.classList.add('active');
    }
  });
}

function initPage() {
  const page = document.body.dataset.page;
  const data = loadData();
  highlightActiveLink();

  if (page === 'login') {
    attachLoginForm();
  }

  if (page === 'dashboard') {
    const issueCount = document.getElementById('issueCount');
    const bookingCount = document.getElementById('bookingCount');
    const resolvedCount = document.getElementById('resolvedCount');
    const openCount = document.getElementById('openCount');
    if (issueCount) issueCount.textContent = `${data.issues.length}`;
    if (bookingCount) bookingCount.textContent = `${data.bookings.length}`;
    if (resolvedCount) {
      const resolved = data.issues.filter((item) => item.status === 'Resolved').length;
      resolvedCount.textContent = `${resolved}`;
    }
    if (openCount) {
      const open = data.issues.filter((item) => item.status === 'Open').length;
      openCount.textContent = `${open}`;
    }
  }

  if (page === 'report-issue') {
    attachReportForm(data);
  }

  if (page === 'view-issues') {
    renderIssuesTable(data.issues);
  }

  if (page === 'booking') {
    attachBookingForm(data);
  }

  if (page === 'admin-panel') {
    renderAdminTables(data);
  }
}

window.addEventListener('DOMContentLoaded', initPage);
