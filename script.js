// User Authentication System
let currentUser = null;

// Predefined doctors list
const DOCTORS = [
  "Dr. Sarah Johnson (Cardiology)",
  "Dr. Michael Chen (Neurology)",
  "Dr. Emily Davis (Pediatrics)",
  "Dr. James Wilson (Orthopedics)",
  "Dr. Sagar Bastola (Phycologist)",
];

// Global state
let patients = [];
let appointments = [];

// DOM Elements
const navItems = document.querySelectorAll(".nav-item");
const sections = {
  home: document.getElementById("home-section"),
  dashboard: document.getElementById("dashboard-section"),
  patients: document.getElementById("patients-section"),
  appointments: document.getElementById("appointments-section"),
};
const hamburgerMenu = document.getElementById("hamburgerMenu");
const navMenu = document.getElementById("navMenu");
const mobileOverlay = document.getElementById("mobileOverlay");

// Patient table body
const patientsTableBody = document.getElementById("patientsTableBody");
// Appointment table body
const appointmentsTableBody = document.getElementById("appointmentsTableBody");

// Add Patient Form
const addPatientForm = document.getElementById("addPatientForm");

// Add Appointment Form
const addAppointmentForm = document.getElementById("addAppointmentForm");
const appPatientSelect = document.getElementById("appPatientId");
const appDoctorSelect = document.getElementById("appDoctorId");

// Modals
const editPatientModal = document.getElementById("editPatientModal");
const editAppointmentModal = document.getElementById("editAppointmentModal");
const closePatientModal = document.getElementById("closePatientModal");
const closeAppointmentModal = document.getElementById("closeAppointmentModal");
const editPatientForm = document.getElementById("editPatientForm");
const editAppointmentForm = document.getElementById("editAppointmentForm");

// Dashboard elements
const totalPatientsSpan = document.getElementById("totalPatients");
const totalAppointmentsSpan = document.getElementById("totalAppointments");
const upcomingCountSpan = document.getElementById("upcomingCount");
const recentPatientsList = document.getElementById("recentPatientsList");

// ==================== HAMBURGER MENU FUNCTIONS ====================

// Toggle mobile menu
function toggleMobileMenu() {
  if (hamburgerMenu && navMenu && mobileOverlay) {
    hamburgerMenu.classList.toggle("active");
    navMenu.classList.toggle("active");
    mobileOverlay.classList.toggle("active");

    // Prevent body scroll when menu is open
    if (navMenu.classList.contains("active")) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }
}

// Close mobile menu
function closeMobileMenu() {
  if (hamburgerMenu && navMenu && mobileOverlay) {
    hamburgerMenu.classList.remove("active");
    navMenu.classList.remove("active");
    mobileOverlay.classList.remove("active");
    document.body.style.overflow = "";
  }
}

// Event listeners for mobile menu
if (hamburgerMenu) {
  hamburgerMenu.addEventListener("click", toggleMobileMenu);
}

if (mobileOverlay) {
  mobileOverlay.addEventListener("click", closeMobileMenu);
}

// Close menu when a nav item is clicked (mobile)
navItems.forEach((item) => {
  item.addEventListener("click", () => {
    if (window.innerWidth <= 768) {
      closeMobileMenu();
    }
  });
});

// Close menu on window resize if open
window.addEventListener("resize", () => {
  if (
    window.innerWidth > 768 &&
    navMenu &&
    navMenu.classList.contains("active")
  ) {
    closeMobileMenu();
  }
});

// Close menu on escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && navMenu && navMenu.classList.contains("active")) {
    closeMobileMenu();
  }
});

// ==================== AUTHENTICATION FUNCTIONS ====================

// Show signup form
window.showSignup = function () {
  const loginBox = document.getElementById("loginBox");
  const signupBox = document.getElementById("signupBox");
  const signupError = document.getElementById("signupError");
  const signupSuccess = document.getElementById("signupSuccess");

  if (loginBox) loginBox.style.display = "none";
  if (signupBox) signupBox.style.display = "block";
  if (signupError) signupError.style.display = "none";
  if (signupSuccess) signupSuccess.style.display = "none";
};

// Show login form
window.showLogin = function () {
  const loginBox = document.getElementById("loginBox");
  const signupBox = document.getElementById("signupBox");
  const loginError = document.getElementById("loginError");

  if (signupBox) signupBox.style.display = "none";
  if (loginBox) loginBox.style.display = "block";
  if (loginError) loginError.style.display = "none";
};

// Handle Signup
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const role = document.getElementById("signupRole").value;
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById(
      "signupConfirmPassword",
    ).value;

    // Validation
    if (password !== confirmPassword) {
      showError("signupError", "Passwords do not match!");
      return;
    }

    if (password.length < 6) {
      showError("signupError", "Password must be at least 6 characters!");
      return;
    }

    // Check if user already exists
    const users = JSON.parse(localStorage.getItem("hms_users") || "[]");
    if (users.find((u) => u.email === email)) {
      showError("signupError", "User with this email already exists!");
      return;
    }

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      name: name,
      email: email,
      role: role,
      password: password, // In production, hash this!
    };

    users.push(newUser);
    localStorage.setItem("hms_users", JSON.stringify(users));

    showSuccess("signupSuccess", "Account created successfully! Please login.");
    signupForm.reset();

    // Switch to login after 2 seconds
    setTimeout(() => {
      showLogin();
    }, 2000);
  });
}

// Handle Login
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    const users = JSON.parse(localStorage.getItem("hms_users") || "[]");
    const user = users.find(
      (u) => u.email === email && u.password === password,
    );

    if (user) {
      currentUser = user;
      localStorage.setItem("hms_current_user", JSON.stringify(user));
      showMainApp();
    } else {
      showError("loginError", "Invalid email or password!");
    }
  });
}

// Show error message
function showError(elementId, message) {
  const errorDiv = document.getElementById(elementId);
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.style.display = "block";
    setTimeout(() => {
      errorDiv.style.display = "none";
    }, 3000);
  }
}

// Show success message
function showSuccess(elementId, message) {
  const successDiv = document.getElementById(elementId);
  if (successDiv) {
    successDiv.textContent = message;
    successDiv.style.display = "block";
    setTimeout(() => {
      successDiv.style.display = "none";
    }, 3000);
  }
}

// Show main application
function showMainApp() {
  const authContainer = document.getElementById("authContainer");
  const appWrapper = document.getElementById("appWrapper");
  const userNameDisplay = document.getElementById("userNameDisplay");

  if (authContainer) authContainer.style.display = "none";
  if (appWrapper) appWrapper.style.display = "block";
  if (userNameDisplay && currentUser) {
    userNameDisplay.innerHTML = `<i class="fas fa-user-circle"></i> ${currentUser.name} (${currentUser.role})`;
  }

  // Initialize app
  loadData();
  refreshUI();
  addStatusStyles();
  navigateToHome();
}

// Logout function
window.logout = function () {
  currentUser = null;
  localStorage.removeItem("hms_current_user");

  const authContainer = document.getElementById("authContainer");
  const appWrapper = document.getElementById("appWrapper");
  const loginForm = document.getElementById("loginForm");

  if (authContainer) authContainer.style.display = "flex";
  if (appWrapper) appWrapper.style.display = "none";
  if (loginForm) loginForm.reset();

  closeMobileMenu();
};

// Check authentication
function checkAuth() {
  const savedUser = localStorage.getItem("hms_current_user");
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    showMainApp();
  } else {
    const authContainer = document.getElementById("authContainer");
    const appWrapper = document.getElementById("appWrapper");
    if (authContainer) authContainer.style.display = "flex";
    if (appWrapper) appWrapper.style.display = "none";
  }
}

// Navigation functions
window.navigateToHome = function () {
  setActiveSection("home");
};

window.navigateToDashboard = function () {
  setActiveSection("dashboard");
};

// Set active section
function setActiveSection(sectionId) {
  // Update navigation active state
  navItems.forEach((nav) => nav.classList.remove("active"));
  const activeNav = Array.from(navItems).find(
    (item) => item.getAttribute("data-section") === sectionId,
  );
  if (activeNav) activeNav.classList.add("active");

  // Update section visibility
  Object.values(sections).forEach((section) => {
    if (section) section.classList.remove("active-section");
  });
  if (sections[sectionId]) sections[sectionId].classList.add("active-section");
}

// ==================== HELPER FUNCTIONS ====================

// Fixed escapeHtml function - handles non-string inputs
function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  if (typeof str !== "string") {
    str = String(str);
  }
  if (!str) return "";

  return str
    .replace(/[&<>]/g, function (m) {
      if (m === "&") return "&amp;";
      if (m === "<") return "&lt;";
      if (m === ">") return "&gt;";
      return m;
    })
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, function (c) {
      return c;
    });
}

// Save data to localStorage
function saveToLocalStorage() {
  localStorage.setItem("hms_patients", JSON.stringify(patients));
  localStorage.setItem("hms_appointments", JSON.stringify(appointments));
}

// Load data from localStorage or seed initial data
function loadData() {
  const storedPatients = localStorage.getItem("hms_patients");
  const storedAppointments = localStorage.getItem("hms_appointments");

  if (storedPatients) {
    patients = JSON.parse(storedPatients);
  } else {
    // Seed sample patients
    patients = [
      {
        id: "p1",
        name: "Olivia Martinez",
        age: 34,
        gender: "Female",
        contact: "+1 234 567 8901",
        diagnosis: "Hypertension",
      },
      {
        id: "p2",
        name: "James Anderson",
        age: 45,
        gender: "Male",
        contact: "+1 345 678 9012",
        diagnosis: "Diabetes Type 2",
      },
      {
        id: "p3",
        name: "Sophia Lee",
        age: 28,
        gender: "Female",
        contact: "+1 456 789 0123",
        diagnosis: "Migraine",
      },
    ];
  }

  if (storedAppointments) {
    appointments = JSON.parse(storedAppointments);
  } else {
    // Seed sample appointments
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 5);

    appointments = [
      {
        id: "a1",
        patientId: "p1",
        patientName: "Olivia Martinez",
        doctor: DOCTORS[0],
        date: today.toISOString().split("T")[0],
        time: "10:30",
        status: "Scheduled",
      },
      {
        id: "a2",
        patientId: "p2",
        patientName: "James Anderson",
        doctor: DOCTORS[1],
        date: tomorrow.toISOString().split("T")[0],
        time: "14:15",
        status: "Scheduled",
      },
      {
        id: "a3",
        patientId: "p3",
        patientName: "Sophia Lee",
        doctor: DOCTORS[2],
        date: nextWeek.toISOString().split("T")[0],
        time: "09:00",
        status: "Scheduled",
      },
    ];
  }

  // Ensure patientName is synced if patient records changed
  syncAppointmentPatientNames();
  saveToLocalStorage();
}

// Sync appointment patient names with current patient records
function syncAppointmentPatientNames() {
  appointments.forEach((app) => {
    const patient = patients.find((p) => p.id === app.patientId);
    if (patient) {
      app.patientName = patient.name;
    } else {
      app.patientName = "[Deleted Patient]";
    }
  });
}

// Update all UI components
function refreshUI() {
  renderPatientsTable();
  renderAppointmentsTable();
  updateDashboard();
  updatePatientDropdowns();
}

// Update dashboard stats and recent patients
function updateDashboard() {
  if (totalPatientsSpan) totalPatientsSpan.textContent = patients.length;
  if (totalAppointmentsSpan)
    totalAppointmentsSpan.textContent = appointments.length;

  // Count upcoming appointments (next 7 days)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 7);

  const upcoming = appointments.filter((app) => {
    if (app.status !== "Scheduled") return false;
    const appDate = new Date(app.date);
    appDate.setHours(0, 0, 0, 0);
    return appDate >= today && appDate <= nextWeek;
  });
  if (upcomingCountSpan) upcomingCountSpan.textContent = upcoming.length;

  // Render recent patients (last 4)
  const recent = [...patients].slice(-4).reverse();
  if (recentPatientsList) {
    if (recent.length === 0) {
      recentPatientsList.innerHTML = "<p>No patients registered.</p>";
    } else {
      recentPatientsList.innerHTML = recent
        .map(
          (p) => `
            <div class="recent-item">
                <span>${escapeHtml(p.name)}</span>
                <span>${escapeHtml(p.age)} yrs</span>
            </div>
          `,
        )
        .join("");
    }
  }
}

// Render patients table
function renderPatientsTable() {
  if (!patientsTableBody) return;

  if (patients.length === 0) {
    patientsTableBody.innerHTML =
      '<tr><td colspan="7">No patients found. Add a new patient above.</td></tr>';
    return;
  }

  patientsTableBody.innerHTML = patients
    .map(
      (patient) => `
        <tr>
            <td>${escapeHtml(patient.id)}</td>
            <td>${escapeHtml(patient.name)}</td>
            <td>${escapeHtml(patient.age)}</td>
            <td>${escapeHtml(patient.gender)}</td>
            <td>${escapeHtml(patient.contact)}</td>
            <td>${escapeHtml(patient.diagnosis || "-")}</td>
            <td class="action-buttons">
                <button class="action-btn edit-btn" data-id="${patient.id}" data-type="patient">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete-btn" data-id="${patient.id}" data-type="patient">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        </tr>
      `,
    )
    .join("");

  // Attach edit/delete listeners for patients
  document.querySelectorAll('.edit-btn[data-type="patient"]').forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = btn.getAttribute("data-id");
      openEditPatientModal(id);
    });
  });

  document
    .querySelectorAll('.delete-btn[data-type="patient"]')
    .forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = btn.getAttribute("data-id");
        deletePatient(id);
      });
    });
}

// Render appointments table
function renderAppointmentsTable() {
  if (!appointmentsTableBody) return;

  if (appointments.length === 0) {
    appointmentsTableBody.innerHTML =
      '<tr><td colspan="7">No appointments scheduled.</td></tr>';
    return;
  }

  appointmentsTableBody.innerHTML = appointments
    .map(
      (app) => `
        <tr>
            <td>${escapeHtml(app.id)}</td>
            <td>${escapeHtml(app.patientName)}</td>
            <td>${escapeHtml(app.doctor)}</td>
            <td>${escapeHtml(app.date)}</td>
            <td>${escapeHtml(app.time)}</td>
            <td><span class="status-badge status-${app.status.toLowerCase()}">${escapeHtml(app.status)}</span></td>
            <td class="action-buttons">
                <button class="action-btn edit-btn" data-id="${app.id}" data-type="appointment">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete-btn" data-id="${app.id}" data-type="appointment">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        </tr>
      `,
    )
    .join("");

  // Attach edit/delete listeners for appointments
  document
    .querySelectorAll('.edit-btn[data-type="appointment"]')
    .forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = btn.getAttribute("data-id");
        openEditAppointmentModal(id);
      });
    });

  document
    .querySelectorAll('.delete-btn[data-type="appointment"]')
    .forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = btn.getAttribute("data-id");
        deleteAppointment(id);
      });
    });
}

// Update patient dropdowns
function updatePatientDropdowns() {
  if (!appPatientSelect) return;

  const options = patients
    .map(
      (p) =>
        `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.age)}, ${escapeHtml(p.gender)})</option>`,
    )
    .join("");
  const defaultOption = '<option value="">-- Select Patient --</option>';
  appPatientSelect.innerHTML = defaultOption + options;

  // Also update edit modal dropdown
  const editSelect = document.getElementById("editAppPatientId");
  if (editSelect) editSelect.innerHTML = defaultOption + options;

  // Populate doctor dropdowns
  const doctorOptions = DOCTORS.map(
    (doc) => `<option value="${escapeHtml(doc)}">${escapeHtml(doc)}</option>`,
  ).join("");
  const defaultDoctor = '<option value="">-- Select Doctor --</option>';
  if (appDoctorSelect)
    appDoctorSelect.innerHTML = defaultDoctor + doctorOptions;

  const editDoctorSelect = document.getElementById("editAppDoctorId");
  if (editDoctorSelect)
    editDoctorSelect.innerHTML = defaultDoctor + doctorOptions;
}

// ==================== CRUD: PATIENTS ====================

function addPatient(name, age, gender, contact, diagnosis) {
  if (!name || !age || !gender || !contact) {
    alert("Please fill all required fields (Name, Age, Gender, Contact).");
    return false;
  }

  const newId = "P" + Date.now() + Math.floor(Math.random() * 1000);
  const newPatient = {
    id: newId,
    name: name.trim(),
    age: parseInt(age),
    gender: gender,
    contact: contact.trim(),
    diagnosis: diagnosis ? diagnosis.trim() : "",
  };

  patients.push(newPatient);
  saveToLocalStorage();
  refreshUI();
  return true;
}

function updatePatient(id, updatedData) {
  const index = patients.findIndex((p) => p.id === id);
  if (index !== -1) {
    patients[index] = { ...patients[index], ...updatedData };
    // Update patient name in related appointments
    appointments.forEach((app) => {
      if (app.patientId === id) {
        app.patientName = updatedData.name;
      }
    });
    saveToLocalStorage();
    refreshUI();
    return true;
  }
  return false;
}

function deletePatient(id) {
  if (
    confirm(
      "Are you sure you want to delete this patient? All associated appointments will also be deleted.",
    )
  ) {
    // Remove patient
    patients = patients.filter((p) => p.id !== id);
    // Delete all appointments linked to this patient
    appointments = appointments.filter((app) => app.patientId !== id);
    saveToLocalStorage();
    refreshUI();
  }
}

// ==================== CRUD: APPOINTMENTS ====================

function addAppointment(patientId, doctor, date, time, status) {
  if (!patientId || !doctor || !date || !time) {
    alert("Please select patient, doctor, date and time.");
    return false;
  }

  const patient = patients.find((p) => p.id === patientId);
  if (!patient) {
    alert("Selected patient does not exist. Please refresh and try again.");
    return false;
  }

  const newId = "A" + Date.now() + Math.floor(Math.random() * 1000);
  const newAppointment = {
    id: newId,
    patientId: patient.id,
    patientName: patient.name,
    doctor: doctor,
    date: date,
    time: time,
    status: status || "Scheduled",
  };

  appointments.push(newAppointment);
  saveToLocalStorage();
  refreshUI();
  return true;
}

function updateAppointment(id, updatedFields) {
  const index = appointments.findIndex((a) => a.id === id);
  if (index !== -1) {
    // If patientId changes, update patientName accordingly
    if (
      updatedFields.patientId &&
      updatedFields.patientId !== appointments[index].patientId
    ) {
      const newPatient = patients.find((p) => p.id === updatedFields.patientId);
      if (newPatient) {
        updatedFields.patientName = newPatient.name;
      }
    }
    appointments[index] = { ...appointments[index], ...updatedFields };
    saveToLocalStorage();
    refreshUI();
    return true;
  }
  return false;
}

function deleteAppointment(id) {
  if (confirm("Delete this appointment?")) {
    appointments = appointments.filter((a) => a.id !== id);
    saveToLocalStorage();
    refreshUI();
  }
}

// ==================== MODAL HANDLERS ====================

function openEditPatientModal(patientId) {
  const patient = patients.find((p) => p.id === patientId);
  if (!patient) return;

  const editPatientId = document.getElementById("editPatientId");
  const editPatName = document.getElementById("editPatName");
  const editPatAge = document.getElementById("editPatAge");
  const editPatGender = document.getElementById("editPatGender");
  const editPatContact = document.getElementById("editPatContact");
  const editPatDisease = document.getElementById("editPatDisease");

  if (editPatientId) editPatientId.value = patient.id;
  if (editPatName) editPatName.value = patient.name;
  if (editPatAge) editPatAge.value = patient.age;
  if (editPatGender) editPatGender.value = patient.gender;
  if (editPatContact) editPatContact.value = patient.contact;
  if (editPatDisease) editPatDisease.value = patient.diagnosis || "";

  if (editPatientModal) editPatientModal.style.display = "flex";
}

function openEditAppointmentModal(appointmentId) {
  const appointment = appointments.find((a) => a.id === appointmentId);
  if (!appointment) return;

  const editAppointmentId = document.getElementById("editAppointmentId");
  const editAppPatientId = document.getElementById("editAppPatientId");
  const editAppDoctorId = document.getElementById("editAppDoctorId");
  const editAppDate = document.getElementById("editAppDate");
  const editAppTime = document.getElementById("editAppTime");
  const editAppStatus = document.getElementById("editAppStatus");

  if (editAppointmentId) editAppointmentId.value = appointment.id;
  if (editAppPatientId) editAppPatientId.value = appointment.patientId;
  if (editAppDoctorId) editAppDoctorId.value = appointment.doctor;
  if (editAppDate) editAppDate.value = appointment.date;
  if (editAppTime) editAppTime.value = appointment.time;
  if (editAppStatus) editAppStatus.value = appointment.status;

  if (editAppointmentModal) editAppointmentModal.style.display = "flex";
}

function closeModals() {
  if (editPatientModal) editPatientModal.style.display = "none";
  if (editAppointmentModal) editAppointmentModal.style.display = "none";
}

// ==================== EVENT LISTENERS ====================

// Navigation
navItems.forEach((item) => {
  item.addEventListener("click", () => {
    const sectionId = item.getAttribute("data-section");
    setActiveSection(sectionId);
  });
});

// Add Patient Form
if (addPatientForm) {
  addPatientForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("patName").value;
    const age = document.getElementById("patAge").value;
    const gender = document.getElementById("patGender").value;
    const contact = document.getElementById("patContact").value;
    const diagnosis = document.getElementById("patDisease").value;

    if (addPatient(name, age, gender, contact, diagnosis)) {
      addPatientForm.reset();
      setActiveSection("patients");
    }
  });
}

// Add Appointment Form
if (addAppointmentForm) {
  addAppointmentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const patientId = document.getElementById("appPatientId").value;
    const doctor = document.getElementById("appDoctorId").value;
    const date = document.getElementById("appDate").value;
    const time = document.getElementById("appTime").value;
    const status = document.getElementById("appStatus").value;

    if (addAppointment(patientId, doctor, date, time, status)) {
      addAppointmentForm.reset();
      setActiveSection("appointments");
    }
  });
}

// Edit Patient Form
if (editPatientForm) {
  editPatientForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("editPatientId").value;
    const updatedData = {
      name: document.getElementById("editPatName").value,
      age: parseInt(document.getElementById("editPatAge").value),
      gender: document.getElementById("editPatGender").value,
      contact: document.getElementById("editPatContact").value,
      diagnosis: document.getElementById("editPatDisease").value,
    };

    if (updatePatient(id, updatedData)) {
      closeModals();
    }
  });
}

// Edit Appointment Form
if (editAppointmentForm) {
  editAppointmentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("editAppointmentId").value;
    const updatedFields = {
      patientId: document.getElementById("editAppPatientId").value,
      doctor: document.getElementById("editAppDoctorId").value,
      date: document.getElementById("editAppDate").value,
      time: document.getElementById("editAppTime").value,
      status: document.getElementById("editAppStatus").value,
    };

    if (updateAppointment(id, updatedFields)) {
      closeModals();
    }
  });
}

// Close modal buttons
if (closePatientModal) closePatientModal.addEventListener("click", closeModals);
if (closeAppointmentModal)
  closeAppointmentModal.addEventListener("click", closeModals);

// Close modal when clicking outside
window.addEventListener("click", (e) => {
  if (e.target === editPatientModal) closeModals();
  if (e.target === editAppointmentModal) closeModals();
});

// Add status badge styles dynamically
function addStatusStyles() {
  const style = document.createElement("style");
  style.textContent = `
    .status-badge {
      display: inline-block;
      padding: 0.2rem 0.6rem;
      border-radius: 2rem;
      font-size: 0.7rem;
      font-weight: 500;
    }
    .status-scheduled { background: #e0f2fe; color: #0369a1; }
    .status-completed { background: #d1fae5; color: #065f46; }
    .status-cancelled { background: #fee2e2; color: #991b1b; }
  `;
  document.head.appendChild(style);
}

// ==================== INITIALIZATION ====================
document.addEventListener("DOMContentLoaded", () => {
  checkAuth();
});
