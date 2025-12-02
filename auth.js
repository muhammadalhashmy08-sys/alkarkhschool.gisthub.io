// Authentication helper functions
const auth = {
  setToken: (token) => {
    localStorage.setItem('token', token);
  },

  getToken: () => {
    return localStorage.getItem('token');
  },

  setUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
  },

  getUser: () => {
    return JSON.parse(localStorage.getItem('user'));
  },

  isAuthenticated: () => {
    return !!auth.getToken();
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    location.href = '/';
  },

  requireAuth: () => {
    if (!auth.isAuthenticated()) {
      location.href = '/pages/login.html';
    }
  },

  requireRole: (role) => {
    const user = auth.getUser();
    if (!user || user.role !== role) {
      location.href = '/';
    }
  },
};

// Validation helpers
const validators = {
  email: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  password: (password) => {
    return password.length >= 6;
  },

  firstName: (name) => {
    return name.trim().length >= 2;
  },

  lastName: (name) => {
    return name.trim().length >= 2;
  },

  courseCode: (code) => {
    return code.trim().length >= 2;
  },

  courseTitle: (title) => {
    return title.trim().length >= 5;
  },
};

// Format helpers
const formatters = {
  date: (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  },

  time: (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  },

  dateTime: (dateString) => {
    return `${formatters.date(dateString)} ${formatters.time(dateString)}`;
  },

  truncate: (text, length = 100) => {
    return text.length > length ? text.substring(0, length) + '...' : text;
  },
};

// Local storage helpers
const storage = {
  set: (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
  },

  get: (key) => {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  },

  remove: (key) => {
    localStorage.removeItem(key);
  },

  clear: () => {
    localStorage.clear();
  },
};

// Notification helpers
const notify = {
  success: (message) => {
    alert(`✓ ${message}`);
  },

  error: (message) => {
    alert(`✗ ${message}`);
  },

  info: (message) => {
    alert(`ℹ ${message}`);
  },
};
