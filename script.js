// script.js

// A simple "database" using localStorage
if (!localStorage.resources) {
  localStorage.resources = JSON.stringify([]);
}

class Resource {
  constructor(name, type) {
    this.id = Date.now(); // unique ID
    this.name = name;
    this.type = type;
    this.available = true;
    this.timeout = null; // for auto-release
  }

  book(durationMinutes) {
    if (!this.available) {
      alert(`${this.name} is currently booked.`);
      return;
    }

    this.available = false;
    alert(`${this.name} booked for ${durationMinutes} minutes.`);

    // Auto-release after duration
    this.timeout = setTimeout(() => {
      this.available = true;
      saveResources();
      alert(`${this.name} is now available again.`);
      window.location.reload();
    }, durationMinutes * 60 * 1000);
  }
}

function getResources() {
  return JSON.parse(localStorage.resources).map(r => Object.assign(new Resource(), r));
}

function saveResources(resources = getResources()) {
  localStorage.resources = JSON.stringify(resources);
}

function addResource() {
  const name = document.getElementById('resourceName').value;
  const type = document.getElementById('resourceType').value;
  const resources = getResources();

  const newResource = new Resource(name, type);
  resources.push(newResource);
  saveResources(resources);

  alert(`${name} added.`);
  window.location.reload();
}

function loadResources(role) {
  const container = document.getElementById('resource-list');
  container.innerHTML = '';

  const resources = getResources();
  resources.forEach((res, index) => {
    const div = document.createElement('div');
    div.className = 'resource';
    div.innerHTML = `
      <strong>${res.name}</strong> (${res.type})<br>
      Status: ${res.available ? '✅ Available' : '❌ Booked'}
      ${role === 'employee' && res.available ? `
        <br><input type="number" id="duration-${index}" placeholder="Duration (min)">
        <button onclick="bookResource(${res.id}, ${index})">Book</button>` : ''}
    `;
    container.appendChild(div);
  });
}

function bookResource(resourceId, index) {
  const duration = parseInt(document.getElementById(`duration-${index}`).value);
  if (!duration || duration <= 0) {
    alert('Enter valid duration');
    return;
  }

  const resources = getResources();
  const res = resources.find(r => r.id === resourceId);
  res.available = false;

  // Set timeout for auto-release
  setTimeout(() => {
    res.available = true;
    saveResources(resources);
    alert(`${res.name} auto-released.`);
    window.location.reload();
  }, duration * 60 * 1000);

  saveResources(resources);
  alert(`${res.name} booked for ${duration} minutes.`);
  window.location.reload();
}
