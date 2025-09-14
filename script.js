// Data Storage
const JOBS_KEY = 'jobPortal_jobs';
const APPLICATIONS_KEY = 'jobPortal_applications';

// DOM Elements
const postJobBtn = document.getElementById('postJobBtn');
const postJobModal = document.getElementById('postJobModal');
const applicationModal = document.getElementById('applicationModal');
const jobsList = document.getElementById('jobsList');
const filterButtons = document.querySelectorAll('.filter-btn');
const closeButtons = document.querySelectorAll('.close-btn');
const jobPostForm = document.getElementById('jobPostForm');
const applicationForm = document.getElementById('applicationForm');
const contactForm = document.getElementById('contactForm');
const navLinks = document.querySelectorAll('.nav-link');

// State
let currentFilter = 'all';

// Navigation
function showPage(pageId) {
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });
  document.getElementById(pageId).classList.add('active');
}

navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    showPage(`${link.dataset.page}Page`);
  });
});

// Utility Functions
function getJobs() {
  const jobs = localStorage.getItem(JOBS_KEY);
  return jobs ? JSON.parse(jobs) : [];
}

function saveJob(job) {
  const jobs = getJobs();
  jobs.push(job);
  localStorage.setItem(JOBS_KEY, JSON.stringify(jobs));
}

function saveApplication(application) {
  const applications = localStorage.getItem(APPLICATIONS_KEY);
  const currentApplications = applications ? JSON.parse(applications) : [];
  currentApplications.push(application);
  localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(currentApplications));
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString();
}

// UI Functions
function createJobCard(job) {
  return `
    <div class="job-card">
      <div class="job-header">
        <div>
          <h3 class="job-title">${job.title}</h3>
          <div class="company">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect width="20" height="14" x="2" y="7" rx="2" ry="2"/>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
            </svg>
            <span>${job.company}</span>
          </div>
        </div>
        <span class="location-badge ${job.isLocal ? 'local' : 'remote'}">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          ${job.isLocal ? 'Local' : 'Remote'}
        </span>
      </div>
      
      <p class="job-description">${job.description}</p>
      
      <div class="job-meta">
        <div class="salary">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/>
            <path d="M12 18V6"/>
          </svg>
          ${job.salary}
        </div>
        <div class="posted-date">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/>
            <line x1="16" x2="16" y1="2" y2="6"/>
            <line x1="8" x2="8" y1="2" y2="6"/>
            <line x1="3" x2="21" y1="10" y2="10"/>
          </svg>
          Posted ${formatDate(job.createdAt)}
        </div>
      </div>
      
      <button class="btn-primary apply-btn" data-job-id="${job.id}">Apply Now</button>
    </div>
  `;
}

function renderJobs() {
  const jobs = getJobs();
  const filteredJobs = jobs.filter(job => {
    if (currentFilter === 'all') return true;
    return currentFilter === 'local' ? job.isLocal : !job.isLocal;
  });

  if (filteredJobs.length === 0) {
    jobsList.innerHTML = `
      <div class="empty-state">
        <p>No jobs found. Be the first to post a job!</p>
      </div>
    `;
    return;
  }

  jobsList.innerHTML = filteredJobs.map(createJobCard).join('');
}

// Modal Functions
function openModal(modalId) {
  document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

// Event Handlers
function handleFilterClick(e) {
  const button = e.target;
  if (!button.classList.contains('filter-btn')) return;

  filterButtons.forEach(btn => btn.classList.remove('active'));
  button.classList.add('active');
  currentFilter = button.dataset.filter;
  renderJobs();
}

function handleJobSubmit(e) {
  e.preventDefault();
  if (!currentUser) {
    alert('Please login to post a job');
    openModal('loginModal');
    return;
  }

  const formData = new FormData(e.target);
  const job = {
    id: crypto.randomUUID(),
    title: formData.get('title'),
    company: formData.get('company'),
    description: formData.get('description'),
    salary: formData.get('salary'),
    isLocal: formData.get('isLocal') === 'on',
    createdAt: new Date().toISOString(),
    userId: currentUser.id
  };

  saveJob(job);
  closeModal('postJobModal');
  e.target.reset();
  renderJobs();
}

function handleApplicationSubmit(e) {
  e.preventDefault();
  if (!currentUser) {
    alert('Please login to apply for jobs');
    openModal('loginModal');
    return;
  }

  const formData = new FormData(e.target);
  const application = {
    id: crypto.randomUUID(),
    jobId: formData.get('jobId'),
    userId: currentUser.id,
    name: formData.get('name'),
    email: formData.get('email'),
    message: formData.get('message'),
    submittedAt: new Date().toISOString()
  };

  saveApplication(application);
  closeModal('applicationModal');
  e.target.reset();
  alert('Application submitted successfully!');
}

function handleContactSubmit(e) {
  e.preventDefault();
  // In a real app, this would send the message to a server
  alert('Message sent successfully!');
  e.target.reset();
}

// Event Listeners
postJobBtn.addEventListener('click', () => {
  if (!currentUser) {
    alert('Please login to post a job');
    openModal('loginModal');
    return;
  }
  openModal('postJobModal');
});

closeButtons.forEach(button => {
  button.addEventListener('click', () => {
    const modal = button.closest('.modal');
    modal.classList.remove('active');
  });
});

document.addEventListener('click', (e) => {
  if (e.target.classList.contains('apply-btn')) {
    if (!currentUser) {
      alert('Please login to apply for jobs');
      openModal('loginModal');
      return;
    }
    const jobId = e.target.dataset.jobId;
    applicationForm.elements.jobId.value = jobId;
    openModal('applicationModal');
  }
});

filterButtons.forEach(button => {
  button.addEventListener('click', handleFilterClick);
});

jobPostForm.addEventListener('submit', handleJobSubmit);
applicationForm.addEventListener('submit', handleApplicationSubmit);
contactForm.addEventListener('submit', handleContactSubmit);

// Close modals when clicking outside
document.querySelectorAll('.modal').forEach(modal => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
    }
  });
});

// Browse Jobs button in hero section
document.querySelector('.hero .btn-primary').addEventListener('click', (e) => {
  e.preventDefault();
  navLinks.forEach(link => {
    if (link.dataset.page === 'jobs') {
      link.click();
    }
  });
});

// Initial render
renderJobs();