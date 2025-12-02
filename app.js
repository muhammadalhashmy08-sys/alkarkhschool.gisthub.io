// Global API URL
const API_URL = 'http://localhost:5000/api';

// Check if user is logged in and update navbar
function initializeApp() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));
  const navAuth = document.getElementById('navAuth');

  if (navAuth) {
    if (token && user) {
      navAuth.textContent = 'Logout';
      navAuth.onclick = logout;
    } else {
      navAuth.textContent = 'Login';
      navAuth.onclick = () => {
        location.href = '/pages/login.html';
        return false;
      };
    }
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  location.href = '/';
}

// Mobile menu toggle
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();

  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.getElementById('navMenu');

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      navMenu.style.display =
        navMenu.style.display === 'none' ? 'flex' : 'none';
    });
  }
});

// API request helper
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}
