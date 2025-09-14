// Auth State Management
const AUTH_KEY = 'jobPortal_auth';

let currentUser = null;

// DOM Elements
const authButtons = document.getElementById('authButtons');
const userMenu = document.getElementById('userMenu');
const userDisplayName = document.getElementById('userDisplayName');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const logoutBtn = document.getElementById('logoutBtn');

// Load auth state from localStorage
function loadAuthState() {
  const auth = localStorage.getItem(AUTH_KEY);
  if (auth) {
    currentUser = JSON.parse(auth);
    updateUIForAuthState();
  }
}

// Update UI based on auth state
function updateUIForAuthState() {
  if (currentUser) {
    authButtons.classList.add('hidden');
    userMenu.classList.remove('hidden');
    userDisplayName.textContent = currentUser.name;
  } else {
    authButtons.classList.remove('hidden');
    userMenu.classList.add('hidden');
    userDisplayName.textContent = '';
  }
}

// Handle login
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const email = formData.get('email');
  const password = formData.get('password');

  // In a real app, this would be an API call
  const users = JSON.parse(localStorage.getItem('jobPortal_users') || '[]');
  const user = users.find(u => u.email === email && u.password === password);

  if (user) {
    currentUser = {
      id: user.id,
      name: user.name,
      email: user.email
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(currentUser));
    updateUIForAuthState();
    closeModal('loginModal');
    e.target.reset();
  } else {
    alert('Invalid email or password');
  }
});

// Handle signup
signupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const name = formData.get('name');
  const email = formData.get('email');
  const password = formData.get('password');
  const confirmPassword = formData.get('confirmPassword');

  if (password !== confirmPassword) {
    alert('Passwords do not match');
    return;
  }

  // In a real app, this would be an API call
  const users = JSON.parse(localStorage.getItem('jobPortal_users') || '[]');
  if (users.some(u => u.email === email)) {
    alert('Email already exists');
    return;
  }

  const newUser = {
    id: crypto.randomUUID(),
    name,
    email,
    password // In a real app, this would be hashed
  };

  users.push(newUser);
  localStorage.setItem('jobPortal_users', JSON.stringify(users));

  currentUser = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(currentUser));
  updateUIForAuthState();
  closeModal('signupModal');
  e.target.reset();
});

// Handle logout
logoutBtn.addEventListener('click', () => {
  currentUser = null;
  localStorage.removeItem(AUTH_KEY);
  updateUIForAuthState();
  document.querySelector('.user-menu .dropdown-menu').classList.add('hidden');
});

// Toggle user menu dropdown
document.querySelector('.user-button').addEventListener('click', () => {
  document.querySelector('.user-menu .dropdown-menu').classList.toggle('hidden');
});

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
  if (!e.target.closest('.user-menu')) {
    document.querySelector('.user-menu .dropdown-menu').classList.add('hidden');
  }
});

// Modal switcher for login/signup links
document.addEventListener('click', (e) => {
  const modalLink = e.target.closest('[data-modal]');
  if (modalLink) {
    e.preventDefault();
    const currentModal = modalLink.closest('.modal');
    if (currentModal) {
      currentModal.classList.remove('active');
    }
    const targetModal = document.getElementById(modalLink.dataset.modal);
    targetModal.classList.add('active');
  }
});

// Initialize auth state
loadAuthState();