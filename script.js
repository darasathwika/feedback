/* ==========================================================================
   FeedPulse — Immutable Feedback Management System Logic
   ==========================================================================
   CORE ARCHITECTURAL INVARIANT:
   Submitted feedback is strictly ONE-WAY and IMMUTABLE.
   - FeedbackStore provides ONLY read (getAll, getStats) and append (add).
   - No edit, update, or delete methods exist for feedback records.
   - All returned records are frozen via Object.freeze().
   ========================================================================== */

(function () {
  'use strict';

  // ========================================================================
  // 1. CONSTANTS & STORAGE KEYS
  // ========================================================================
  const STORAGE_KEYS = Object.freeze({
    USERS: 'feedpulse_users_v1',
    FEEDBACKS: 'feedpulse_feedbacks_v1',
    CONTACTS: 'feedpulse_contacts_v1',
    SESSION: 'feedpulse_session_v1',
    REMEMBER: 'feedpulse_remember_v1'
  });

  const CATEGORIES = Object.freeze([
    {
      name: 'Product',
      short: 'Product',
      description: 'Hardware or software quality, features, reliability, and overall build.',
      color: 'blue'
    },
    {
      name: 'Service',
      short: 'Service',
      description: 'Service execution speed, professionalism, and fulfillment standards.',
      color: 'purple'
    },
    {
      name: 'Website',
      short: 'Website',
      description: 'Navigation clarity, page load speed, accessibility, and web usability.',
      color: 'emerald'
    },
    {
      name: 'Customer Support',
      short: 'Support',
      description: 'Helpdesk responsiveness, agent empathy, and issue resolution time.',
      color: 'amber'
    },
    {
      name: 'Delivery',
      short: 'Delivery',
      description: 'Shipping timeliness, parcel packaging condition, and tracking accuracy.',
      color: 'blue'
    },
    {
      name: 'Application',
      short: 'App',
      description: 'Mobile/desktop app stability, performance, UI polish, and offline UX.',
      color: 'purple'
    },
    {
      name: 'Overall Experience',
      short: 'Overall',
      description: 'Holistic satisfaction across the end-to-end customer journey.',
      color: 'emerald'
    },
    {
      name: 'Other',
      short: 'Other',
      description: 'General suggestions, feature requests, and miscellaneous feedback.',
      color: 'amber'
    }
  ]);

  const CATEGORY_NAMES = Object.freeze(CATEGORIES.map((c) => c.name));

  const RATING_LABELS = Object.freeze({
    1: '1 / 5 — Very Poor',
    2: '2 / 5 — Poor',
    3: '3 / 5 — Neutral',
    4: '4 / 5 — Good',
    5: '5 / 5 — Excellent'
  });

  const PAGE_META = Object.freeze({
    home: {
      title: 'Home',
      subtitle: 'Welcome to FeedPulse — Immutable Feedback Management System'
    },
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Live analytics, sentiment breakdowns, and real-time charts'
    },
    submit: {
      title: 'Submit Feedback',
      subtitle: 'Record new feedback permanently (one-way read-only submission)'
    },
    view: {
      title: 'View Feedback',
      subtitle: 'Search, filter, sort, and inspect read-only feedback records'
    },
    categories: {
      title: 'Categories',
      subtitle: 'Explore submission volume and ratings across all 8 categories'
    },
    about: {
      title: 'About Us',
      subtitle: 'Understanding Feedback Management Systems and record immutability'
    },
    contact: {
      title: 'Contact Us',
      subtitle: 'Reach out to the FeedPulse team for inquiries or support'
    }
  });

  const PAGE_SIZE = 8;

  // ========================================================================
  // 2. PRE-SEEDED INITIAL DATASET (USERS & FEEDBACKS)
  // ========================================================================
  const SEED_USERS = [
    {
      id: 'usr-admin-1',
      name: 'System Administrator',
      email: 'admin@fms.com',
      phone: '9876543210',
      password: 'admin123',
      role: 'admin',
      createdAt: '2026-06-01T09:00:00.000Z'
    },
    {
      id: 'usr-demo-1',
      name: 'John Doe',
      email: 'john.doe@gmail.com',
      phone: '9876501234',
      password: 'user123',
      role: 'user',
      createdAt: '2026-06-15T11:30:00.000Z'
    },
    {
      id: 'usr-demo-2',
      name: 'Ananya Verma',
      email: 'ananya.verma@example.com',
      phone: '9811223344',
      password: 'user123',
      role: 'user',
      createdAt: '2026-07-10T14:15:00.000Z'
    },
    {
      id: 'usr-demo-3',
      name: 'Rohan Kulkarni',
      email: 'rohan.k@example.com',
      phone: '9822334455',
      password: 'user123',
      role: 'user',
      createdAt: '2026-08-05T16:45:00.000Z'
    }
  ];

  const SEED_FEEDBACKS = [
    {
      id: 'FB-2026-1001',
      name: 'Ananya Verma',
      email: 'ananya.verma@example.com',
      title: 'Crisp build quality and fast onboarding',
      description: 'The product arrived ready to use out of the box and the setup guide was clear and intuitive. Performance has been rock-solid over three weeks.',
      category: 'Product',
      rating: 5,
      createdAt: '2026-06-18T10:15:00.000Z'
    },
    {
      id: 'FB-2026-1002',
      name: 'Rohan Kulkarni',
      email: 'rohan.k@example.com',
      title: 'Support ticket resolved within 20 minutes',
      description: 'Had an invoice discrepancy and the customer support agent resolved it politely on the very first chat interaction.',
      category: 'Customer Support',
      rating: 5,
      createdAt: '2026-06-27T14:40:00.000Z'
    },
    {
      id: 'FB-2026-1003',
      name: 'Meera Nair',
      email: 'meera.nair@example.com',
      title: 'Delivery delayed by two days without SMS alert',
      description: 'The package itself was intact, but tracking updates stalled for 48 hours and no proactive delay notification was sent.',
      category: 'Delivery',
      rating: 2,
      createdAt: '2026-07-09T09:20:00.000Z'
    },
    {
      id: 'FB-2026-1004',
      name: 'John Doe',
      email: 'john.doe@gmail.com',
      title: 'Clean website layout and easy checkout flow',
      description: 'Finding specifications and comparing plans on the website is effortless. Mobile layout adapts nicely without horizontal scrolling.',
      category: 'Website',
      rating: 4,
      createdAt: '2026-07-22T17:05:00.000Z'
    },
    {
      id: 'FB-2026-1005',
      name: 'Karthik Reddy',
      email: 'karthik.r@example.com',
      title: 'Average service turnaround during weekend peak',
      description: 'Service quality was acceptable, though waiting time for confirmation took longer than advertised on Saturday afternoon.',
      category: 'Service',
      rating: 3,
      createdAt: '2026-08-04T12:10:00.000Z'
    },
    {
      id: 'FB-2026-1006',
      name: 'Sneha Iyer',
      email: 'sneha.iyer@example.com',
      title: 'Mobile application crashes on low-network mode',
      description: 'Whenever the connection switches from Wi-Fi to 4G inside the application, the dashboard screen freezes and requires a restart.',
      category: 'Application',
      rating: 1,
      createdAt: '2026-08-19T18:30:00.000Z'
    },
    {
      id: 'FB-2026-1007',
      name: 'Arjun Malhotra',
      email: 'arjun.m@example.com',
      title: 'Consistent overall experience across web and support',
      description: 'From initial inquiry to post-purchase onboarding, every team stayed coordinated and transparent.',
      category: 'Overall Experience',
      rating: 5,
      createdAt: '2026-09-06T11:50:00.000Z'
    },
    {
      id: 'FB-2026-1008',
      name: 'Priya Menon',
      email: 'priya.menon@example.com',
      title: 'Suggestion for dark theme scheduling option',
      description: 'It would be great to add an automatic dark mode schedule in user preferences for late-evening usage.',
      category: 'Other',
      rating: 4,
      createdAt: '2026-09-21T20:15:00.000Z'
    },
    {
      id: 'FB-2026-1009',
      name: 'Vikram Singh',
      email: 'vikram.s@example.com',
      title: 'Prompt doorstep delivery with tamper-proof seal',
      description: 'Received the order ahead of schedule with eco-friendly protective packaging and accurate live tracking.',
      category: 'Delivery',
      rating: 5,
      createdAt: '2026-10-08T13:25:00.000Z'
    },
    {
      id: 'FB-2026-1010',
      name: 'John Doe',
      email: 'john.doe@gmail.com',
      title: 'Application v2.4 update boosted loading speed',
      description: 'After the latest application release, pages load almost instantaneously and biometric sign-in works reliably.',
      category: 'Application',
      rating: 5,
      createdAt: '2026-10-18T15:40:00.000Z'
    },
    {
      id: 'FB-2026-1011',
      name: 'Divya Sharma',
      email: 'divya.s@example.com',
      title: 'Website search filter resets unexpectedly',
      description: 'Sorting results works fine, but navigating back from an item clears the previously chosen category filter.',
      category: 'Website',
      rating: 3,
      createdAt: '2026-10-29T10:05:00.000Z'
    },
    {
      id: 'FB-2026-1012',
      name: 'Siddharth Joshi',
      email: 'siddharth.j@example.com',
      title: 'Helpful technical team during installation service',
      description: 'The service engineer walked us through every configuration step and verified performance benchmarks before leaving.',
      category: 'Service',
      rating: 4,
      createdAt: '2026-11-05T16:20:00.000Z'
    },
    {
      id: 'FB-2026-1013',
      name: 'Neha Gupta',
      email: 'neha.gupta@example.com',
      title: 'Long hold time on phone support queue',
      description: 'Had to wait 25 minutes on the support hotline before reaching a representative, though the agent was courteous once connected.',
      category: 'Customer Support',
      rating: 2,
      createdAt: '2026-11-14T11:45:00.000Z'
    },
    {
      id: 'FB-2026-1014',
      name: 'Ananya Verma',
      email: 'ananya.verma@example.com',
      title: 'Reliable product ecosystem and smooth overall journey',
      description: 'Everything integrates cleanly and the immutable audit log builds real confidence for our review panel.',
      category: 'Overall Experience',
      rating: 5,
      createdAt: '2026-11-22T09:10:00.000Z'
    }
  ];

  // ========================================================================
  // 3. UTILITIES & VALIDATION HELPERS
  // ========================================================================
  function safeParseJSON(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim());
  }

  function isValidPhone(phone) {
    const digits = String(phone).replace(/[\s\-()+]/g, '');
    return /^\d{10,15}$/.test(digits);
  }

  function evaluatePasswordStrength(pwd) {
    if (!pwd) return { score: 0, label: 'Enter password', color: '#cbd5e1', width: '0%' };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 8) score++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) return { score, label: 'Weak', color: '#ef4444', width: '25%' };
    if (score === 2) return { score, label: 'Fair', color: '#f59e0b', width: '50%' };
    if (score === 3) return { score, label: 'Good', color: '#3b82f6', width: '75%' };
    return { score, label: 'Strong', color: '#10b981', width: '100%' };
  }

  function formatDateTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatDateShort(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function renderStarsHTML(rating) {
    const count = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    let html = '<span class="stars-inline" aria-label="' + count + ' out of 5 stars">';
    for (let i = 1; i <= 5; i++) {
      html += i <= count ? '★' : '<span class="star-empty">★</span>';
    }
    html += '</span>';
    return html;
  }

  function getSentimentInfo(rating) {
    const r = Number(rating);
    if (r >= 4) return { label: 'Positive', badgeClass: 'green' };
    if (r === 3) return { label: 'Neutral', badgeClass: 'amber' };
    return { label: 'Negative', badgeClass: 'red' };
  }

  function showToast(title, message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <div>
        <div class="toast-title">${escapeHTML(title)}</div>
        <div class="toast-msg">${escapeHTML(message)}</div>
      </div>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(24px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3400);
  }

  function setAlert(elId, message, type = 'error') {
    const el = document.getElementById(elId);
    if (!el) return;
    if (!message) {
      el.className = 'form-alert hidden';
      el.textContent = '';
      return;
    }
    el.className = `form-alert ${type}`;
    el.textContent = message;
  }

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    if (input) {
      if (message) input.classList.add('invalid');
      else input.classList.remove('invalid');
    }
    if (err) err.textContent = message || '';
  }

  // ========================================================================
  // 4. DATA LAYER (USERS & STRICTLY APPEND-ONLY IMMUTABLE FEEDBACK STORE)
  // ========================================================================
  function seedInitialData() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.FEEDBACKS)) {
      localStorage.setItem(STORAGE_KEYS.FEEDBACKS, JSON.stringify(SEED_FEEDBACKS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CONTACTS)) {
      localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify([]));
    }
  }

  const UserStore = {
    getAll() {
      const list = safeParseJSON(localStorage.getItem(STORAGE_KEYS.USERS), []);
      return Array.isArray(list) ? list : [];
    },
    findByEmail(email) {
      const target = String(email || '').trim().toLowerCase();
      return this.getAll().find((u) => u.email.toLowerCase() === target) || null;
    },
    register({ name, email, phone, password }) {
      const users = this.getAll();
      if (this.findByEmail(email)) {
        return { ok: false, error: 'An account with this email ID is already registered.' };
      }
      const newUser = {
        id: 'usr-' + Date.now(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        role: 'user',
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      return { ok: true, user: newUser };
    },
    resetPassword(email, phone, newPassword) {
      const users = this.getAll();
      const targetEmail = String(email || '').trim().toLowerCase();
      const targetDigits = String(phone || '').replace(/[\s\-()+]/g, '');
      const idx = users.findIndex(
        (u) => u.email.toLowerCase() === targetEmail && u.phone.replace(/[\s\-()+]/g, '') === targetDigits
      );
      if (idx === -1) {
        return { ok: false, error: 'No matching account found for that email and phone number.' };
      }
      users[idx].password = newPassword;
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      return { ok: true };
    }
  };

  /**
   * FeedbackStore — STRICTLY IMMUTABLE & APPEND-ONLY
   * Deliberately exposes ONLY getAll(), add(), and computeStats().
   * No update(), edit(), or delete() methods exist anywhere.
   */
  const FeedbackStore = Object.freeze({
    getAll() {
      const raw = safeParseJSON(localStorage.getItem(STORAGE_KEYS.FEEDBACKS), []);
      const list = Array.isArray(raw) ? raw : [];
      return Object.freeze(list.map((item) => Object.freeze({ ...item })));
    },

    generateUniqueId(existingList) {
      const existingIds = new Set(existingList.map((f) => f.id));
      const year = new Date().getFullYear();
      let seq = 1001 + existingList.length;
      let candidate = `FB-${year}-${seq}`;
      while (existingIds.has(candidate)) {
        seq += 1;
        candidate = `FB-${year}-${seq}`;
      }
      return candidate;
    },

    add({ name, email, title, description, category, rating }) {
      const existing = safeParseJSON(localStorage.getItem(STORAGE_KEYS.FEEDBACKS), []);
      const list = Array.isArray(existing) ? existing : [];

      if (!CATEGORY_NAMES.includes(category)) {
        throw new Error('Invalid category selected.');
      }
      const numericRating = Number(rating);
      if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
        throw new Error('Star rating must be between 1 and 5.');
      }

      const record = Object.freeze({
        id: this.generateUniqueId(list),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        title: title.trim(),
        description: description.trim(),
        category,
        rating: numericRating,
        createdAt: new Date().toISOString()
      });

      const nextList = [...list, record];
      localStorage.setItem(STORAGE_KEYS.FEEDBACKS, JSON.stringify(nextList));
      return record;
    },

    computeStats(records) {
      const total = records.length;
      let positive = 0;
      let negative = 0;
      let neutral = 0;
      let sumRating = 0;
      const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      const byCategory = {};

      CATEGORY_NAMES.forEach((cat) => {
        byCategory[cat] = { count: 0, sum: 0, avg: 0 };
      });

      records.forEach((fb) => {
        const r = Number(fb.rating) || 0;
        sumRating += r;
        if (r >= 4) positive++;
        else if (r === 3) neutral++;
        else negative++;

        if (ratingCounts[r] !== undefined) ratingCounts[r]++;
        if (byCategory[fb.category]) {
          byCategory[fb.category].count++;
          byCategory[fb.category].sum += r;
        }
      });

      Object.keys(byCategory).forEach((cat) => {
        const c = byCategory[cat];
        c.avg = c.count > 0 ? Number((c.sum / c.count).toFixed(2)) : 0;
      });

      return {
        total,
        positive,
        negative,
        neutral,
        avgRating: total > 0 ? Number((sumRating / total).toFixed(2)) : 0,
        positivePct: total > 0 ? Math.round((positive / total) * 100) : 0,
        negativePct: total > 0 ? Math.round((negative / total) * 100) : 0,
        neutralPct: total > 0 ? Math.round((neutral / total) * 100) : 0,
        ratingCounts,
        byCategory
      };
    }
  });

  // ========================================================================
  // 5. APPLICATION STATE
  // ========================================================================
  const state = {
    currentUser: null,
    currentPage: 'home',
    dashboardScope: 'all',
    viewFilters: {
      search: '',
      category: 'all',
      rating: 'all',
      sort: 'date-desc',
      page: 1
    },
    selectedCategoryCard: null,
    ratingSelected: 0,
    categoryDropdownOpen: false,
    categoryHighlightIdx: -1
  };

  // ========================================================================
  // 6. SESSION MANAGEMENT
  // ========================================================================
  function loadSession() {
    const fromLocal = safeParseJSON(localStorage.getItem(STORAGE_KEYS.SESSION), null);
    const fromSess = safeParseJSON(sessionStorage.getItem(STORAGE_KEYS.SESSION), null);
    const session = fromLocal || fromSess;
    if (!session || !session.email) return null;
    const freshUser = UserStore.findByEmail(session.email);
    return freshUser ? { ...freshUser } : null;
  }

  function saveSession(user, remember) {
    const payload = JSON.stringify({ email: user.email, role: user.role, loginAt: new Date().toISOString() });
    if (remember) {
      localStorage.setItem(STORAGE_KEYS.SESSION, payload);
      localStorage.setItem(STORAGE_KEYS.REMEMBER, user.email);
      sessionStorage.removeItem(STORAGE_KEYS.SESSION);
    } else {
      sessionStorage.setItem(STORAGE_KEYS.SESSION, payload);
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      localStorage.removeItem(STORAGE_KEYS.REMEMBER);
    }
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    sessionStorage.removeItem(STORAGE_KEYS.SESSION);
  }

  // ========================================================================
  // 7. AUTHENTICATION UI & HANDLERS
  // ========================================================================
  function showAuthView(mode = 'login') {
    document.getElementById('auth-view').classList.remove('hidden');
    document.getElementById('app-view').classList.add('hidden');
    const loginPanel = document.getElementById('login-panel');
    const signupPanel = document.getElementById('signup-panel');
    setAlert('login-alert', '');
    setAlert('signup-alert', '');

    if (mode === 'signup') {
      loginPanel.classList.add('hidden');
      signupPanel.classList.remove('hidden');
    } else {
      signupPanel.classList.add('hidden');
      loginPanel.classList.remove('hidden');
      const remembered = localStorage.getItem(STORAGE_KEYS.REMEMBER);
      if (remembered) {
        document.getElementById('login-email').value = remembered;
        document.getElementById('remember-me').checked = true;
      }
    }
  }

  function enterApp(user) {
    state.currentUser = user;
    document.getElementById('auth-view').classList.add('hidden');
    document.getElementById('app-view').classList.remove('hidden');

    // Update Sidebar User Info
    const initials = user.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'U';

    document.getElementById('sidebar-avatar').textContent = initials;
    document.getElementById('sidebar-user-name').textContent = user.name;
    document.getElementById('sidebar-user-role').textContent =
      user.role === 'admin' ? 'Administrator' : 'Standard User';

    // Pre-fill user details in Submit Feedback & Contact forms
    prefillUserForms();

    // Navigate to Home (or saved hash if valid)
    const hashPage = window.location.hash.replace('#', '');
    const startPage = PAGE_META[hashPage] ? hashPage : 'home';
    navigateTo(startPage);
  }

  function prefillUserForms() {
    if (!state.currentUser) return;
    const fbName = document.getElementById('fb-name');
    const fbEmail = document.getElementById('fb-email');
    const cName = document.getElementById('contact-name');
    const cEmail = document.getElementById('contact-email');
    if (fbName && !fbName.value.trim()) fbName.value = state.currentUser.name;
    if (fbEmail && !fbEmail.value.trim()) fbEmail.value = state.currentUser.email;
    if (cName && !cName.value.trim()) cName.value = state.currentUser.name;
    if (cEmail && !cEmail.value.trim()) cEmail.value = state.currentUser.email;
  }

  function initAuthEvents() {
    // Switch between Login and Signup
    document.getElementById('go-to-signup').addEventListener('click', () => showAuthView('signup'));
    document.getElementById('go-to-login').addEventListener('click', () => showAuthView('login'));

    // Password Show/Hide Toggles
    document.querySelectorAll('.password-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-toggle-target');
        const input = document.getElementById(targetId);
        if (!input) return;
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        btn.querySelector('.eye-open').classList.toggle('hidden', isPassword);
        btn.querySelector('.eye-closed').classList.toggle('hidden', !isPassword);
        btn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
      });
    });

    // Quick-Fill Demo Buttons
    document.getElementById('quick-fill-admin').addEventListener('click', () => {
      showAuthView('login');
      document.getElementById('login-email').value = 'admin@fms.com';
      document.getElementById('login-password').value = 'admin123';
      setFieldError('login-email', 'login-email-error', '');
      setFieldError('login-password', 'login-password-error', '');
      showToast('Demo Credentials Filled', 'Admin credentials ready — click Login.', 'info');
    });

    document.getElementById('quick-fill-user').addEventListener('click', () => {
      showAuthView('login');
      document.getElementById('login-email').value = 'john.doe@gmail.com';
      document.getElementById('login-password').value = 'user123';
      setFieldError('login-email', 'login-email-error', '');
      setFieldError('login-password', 'login-password-error', '');
      showToast('Demo Credentials Filled', 'User credentials ready — click Login.', 'info');
    });

    // Login Form Submission
    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      setAlert('login-alert', '');

      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const remember = document.getElementById('remember-me').checked;

      let valid = true;
      if (!email) {
        setFieldError('login-email', 'login-email-error', 'Email ID is required.');
        valid = false;
      } else if (!isValidEmail(email)) {
        setFieldError('login-email', 'login-email-error', 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldError('login-email', 'login-email-error', '');
      }

      if (!password) {
        setFieldError('login-password', 'login-password-error', 'Password is required.');
        valid = false;
      } else {
        setFieldError('login-password', 'login-password-error', '');
      }

      if (!valid) return;

      const user = UserStore.findByEmail(email);
      if (!user || user.password !== password) {
        setAlert('login-alert', 'Invalid email ID or password. Please check your credentials and try again.', 'error');
        return;
      }

      saveSession(user, remember);
      document.getElementById('login-form').reset();
      showToast('Login Successful', `Welcome back, ${user.name}!`, 'success');
      enterApp(user);
    });

    // Signup Password Strength Meter
    const signupPwdInput = document.getElementById('signup-password');
    signupPwdInput.addEventListener('input', () => {
      const info = evaluatePasswordStrength(signupPwdInput.value);
      const fill = document.getElementById('strength-bar-fill');
      const label = document.getElementById('strength-label');
      fill.style.width = info.width;
      fill.style.backgroundColor = info.color;
      label.textContent = `Strength: ${info.label}`;
      label.style.color = info.score >= 3 ? info.color : 'var(--text-muted)';
    });

    // Signup Form Submission
    document.getElementById('signup-form').addEventListener('submit', (e) => {
      e.preventDefault();
      setAlert('signup-alert', '');

      const name = document.getElementById('signup-name').value.trim();
      const email = document.getElementById('signup-email').value.trim();
      const phone = document.getElementById('signup-phone').value.trim();
      const password = document.getElementById('signup-password').value;
      const confirm = document.getElementById('signup-confirm').value;

      let valid = true;

      if (!name || name.length < 2) {
        setFieldError('signup-name', 'signup-name-error', 'Full name is required (min 2 characters).');
        valid = false;
      } else {
        setFieldError('signup-name', 'signup-name-error', '');
      }

      if (!email) {
        setFieldError('signup-email', 'signup-email-error', 'Email ID is required.');
        valid = false;
      } else if (!isValidEmail(email)) {
        setFieldError('signup-email', 'signup-email-error', 'Enter a valid email address.');
        valid = false;
      } else {
        setFieldError('signup-email', 'signup-email-error', '');
      }

      if (!phone) {
        setFieldError('signup-phone', 'signup-phone-error', 'Phone number is required.');
        valid = false;
      } else if (!isValidPhone(phone)) {
        setFieldError('signup-phone', 'signup-phone-error', 'Enter a valid 10–15 digit phone number.');
        valid = false;
      } else {
        setFieldError('signup-phone', 'signup-phone-error', '');
      }

      if (!password) {
        setFieldError('signup-password', 'signup-password-error', 'Password is required.');
        valid = false;
      } else if (password.length < 6 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        setFieldError(
          'signup-password',
          'signup-password-error',
          'Password must be at least 6 characters and include letters and numbers.'
        );
        valid = false;
      } else {
        setFieldError('signup-password', 'signup-password-error', '');
      }

      if (!confirm) {
        setFieldError('signup-confirm', 'signup-confirm-error', 'Please confirm your password.');
        valid = false;
      } else if (password !== confirm) {
        setFieldError('signup-confirm', 'signup-confirm-error', 'Passwords do not match.');
        valid = false;
      } else {
        setFieldError('signup-confirm', 'signup-confirm-error', '');
      }

      if (!valid) return;

      const res = UserStore.register({ name, email, phone, password });
      if (!res.ok) {
        setFieldError('signup-email', 'signup-email-error', res.error);
        setAlert('signup-alert', res.error, 'error');
        return;
      }

      document.getElementById('signup-form').reset();
      document.getElementById('strength-bar-fill').style.width = '0%';
      document.getElementById('strength-label').textContent = 'Strength: Enter password';

      showToast('Account Created', 'Registration successful! You can now sign in.', 'success');
      showAuthView('login');
      document.getElementById('login-email').value = res.user.email;
      setAlert('login-alert', 'Account created successfully! Please sign in with your password.', 'success');
    });

    // Forgot Password Modal
    document.getElementById('forgot-password-btn').addEventListener('click', () => {
      setAlert('forgot-alert', '');
      document.getElementById('forgot-form').reset();
      openModal('forgot-modal');
    });

    document.getElementById('forgot-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('forgot-email').value.trim();
      const phone = document.getElementById('forgot-phone').value.trim();
      const newPwd = document.getElementById('forgot-new-password').value;

      if (!isValidEmail(email) || !isValidPhone(phone)) {
        setAlert('forgot-alert', 'Please enter a valid registered email and phone number.', 'error');
        return;
      }
      if (newPwd.length < 6 || !/[A-Za-z]/.test(newPwd) || !/\d/.test(newPwd)) {
        setAlert('forgot-alert', 'New password must be at least 6 characters with letters and numbers.', 'error');
        return;
      }

      const res = UserStore.resetPassword(email, phone, newPwd);
      if (!res.ok) {
        setAlert('forgot-alert', res.error, 'error');
        return;
      }

      closeModal('forgot-modal');
      showToast('Password Updated', 'Your password has been reset. Please login.', 'success');
      document.getElementById('login-email').value = email;
    });
  }

  // ========================================================================
  // 8. NAVIGATION & MOBILE SIDEBAR
  // ========================================================================
  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.add('hidden');
  }

  function navigateTo(pageKey) {
    if (!PAGE_META[pageKey]) pageKey = 'home';
    state.currentPage = pageKey;
    window.location.hash = pageKey;

    // Active sidebar link
    document.querySelectorAll('.sidebar-nav .nav-item[data-page]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-page') === pageKey);
    });

    // Active page section
    document.querySelectorAll('.page-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `page-${pageKey}`);
    });

    // Topbar title
    document.getElementById('topbar-title').textContent = PAGE_META[pageKey].title;
    document.getElementById('topbar-subtitle').textContent = PAGE_META[pageKey].subtitle;

    closeMobileSidebar();

    // Render page-specific live content
    if (pageKey === 'home') renderHomePage();
    else if (pageKey === 'dashboard') renderDashboard();
    else if (pageKey === 'submit') prefillUserForms();
    else if (pageKey === 'view') renderViewFeedbackPage();
    else if (pageKey === 'categories') renderCategoriesPage();
    else if (pageKey === 'contact') prefillUserForms();
  }

  function initNavigation() {
    document.querySelectorAll('.sidebar-nav .nav-item[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-page')));
    });

    document.querySelectorAll('[data-nav-go]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-nav-go')));
    });

    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('sidebar-backdrop').classList.remove('hidden');
    });

    document.getElementById('sidebar-close-btn').addEventListener('click', closeMobileSidebar);
    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);

    document.getElementById('logout-btn').addEventListener('click', () => {
      clearSession();
      state.currentUser = null;
      state.selectedCategoryCard = null;
      document.getElementById('fb-name').value = '';
      document.getElementById('fb-email').value = '';
      document.getElementById('contact-name').value = '';
      document.getElementById('contact-email').value = '';
      showToast('Logged Out', 'You have been signed out safely.', 'info');
      showAuthView('login');
    });
  }

  // ========================================================================
  // 9. HOME PAGE RENDERER
  // ========================================================================
  function renderHomePage() {
    const user = state.currentUser;
    if (!user) return;
    const all = FeedbackStore.getAll();
    const stats = FeedbackStore.computeStats(all);

    document.getElementById('home-role-pill').textContent =
      user.role === 'admin' ? 'Administrator Workspace' : 'Registered User Workspace';
    document.getElementById('home-welcome-heading').textContent = `Welcome back, ${user.name}!`;
    document.getElementById('home-stat-total').textContent = stats.total;
    document.getElementById('home-stat-avg').textContent = `${stats.avgRating.toFixed(1)} ★`;
    document.getElementById('home-stat-pos').textContent = `${stats.positivePct}%`;

    const recent = [...all]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 3);

    const container = document.getElementById('home-recent-list');
    if (recent.length === 0) {
      container.innerHTML = '<p class="card-subtitle">No feedback submitted yet. Be the first to share!</p>';
      return;
    }

    container.innerHTML = recent
      .map(
        (fb) => `
      <article class="mini-fb-card" data-fb-id="${escapeHTML(fb.id)}">
        <div class="mini-fb-top">
          <span class="fb-id-code">${escapeHTML(fb.id)}</span>
          <span class="pill-badge purple">${escapeHTML(fb.category)}</span>
        </div>
        <div class="mini-fb-title">${escapeHTML(fb.title)}</div>
        <div class="mini-fb-desc">${escapeHTML(fb.description)}</div>
        <div class="mini-fb-foot">
          ${renderStarsHTML(fb.rating)}
          <span>${formatDateShort(fb.createdAt)}</span>
        </div>
      </article>
    `
      )
      .join('');

    container.querySelectorAll('.mini-fb-card').forEach((card) => {
      card.addEventListener('click', () => openDetailModalById(card.getAttribute('data-fb-id')));
    });
  }

  // ========================================================================
  // 10. DASHBOARD RENDERER & PURE CANVAS CHARTS
  // ========================================================================
  function getScopedDashboardFeedbacks() {
    const all = FeedbackStore.getAll();
    if (state.dashboardScope === 'mine' && state.currentUser) {
      const email = state.currentUser.email.toLowerCase();
      return all.filter((f) => f.email.toLowerCase() === email);
    }
    return all;
  }

  function renderDashboard() {
    const records = getScopedDashboardFeedbacks();
    const stats = FeedbackStore.computeStats(records);

    // Update KPI Cards
    document.getElementById('kpi-total').textContent = stats.total;
    document.getElementById('kpi-positive').textContent = stats.positive;
    document.getElementById('kpi-positive-pct').textContent = `${stats.positivePct}% of submissions (4–5 ★)`;
    document.getElementById('kpi-negative').textContent = stats.negative;
    document.getElementById('kpi-negative-pct').textContent = `${stats.negativePct}% of submissions (1–2 ★)`;
    document.getElementById('kpi-neutral').textContent = stats.neutral;
    document.getElementById('kpi-neutral-pct').textContent = `${stats.neutralPct}% of submissions (3 ★)`;
    document.getElementById('kpi-avg').textContent = stats.avgRating.toFixed(2);
    document.getElementById('kpi-avg-stars').innerHTML = renderStarsHTML(stats.avgRating);

    // Render Rating Distribution (1 to 5 Stars)
    renderRatingDistributionBars(stats);

    // Render Charts
    renderMonthlyChart(records);
    renderSentimentDonut(stats);
    renderCategoryChart(stats);

    // Render Recent Feedbacks
    renderDashboardRecentList(records);

    // Admin Module: Registered Users Directory
    const adminSection = document.getElementById('admin-users-section');
    if (state.currentUser && state.currentUser.role === 'admin') {
      adminSection.classList.remove('hidden');
      renderAdminUsersDirectory();
    } else {
      adminSection.classList.add('hidden');
    }
  }

  function renderRatingDistributionBars(stats) {
    const container = document.getElementById('rating-distribution-bars');
    const total = stats.total;
    let html = '';
    for (let star = 5; star >= 1; star--) {
      const count = stats.ratingCounts[star] || 0;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      html += `
        <div class="rating-bar-row">
          <div class="rating-star-tag">${star} <span>★</span></div>
          <div class="rating-track">
            <div class="rating-fill" style="width: ${pct}%"></div>
          </div>
          <div class="rating-count-text">${count} (${pct}%)</div>
        </div>
      `;
    }
    container.innerHTML = html;
  }

  function renderDashboardRecentList(records) {
    const container = document.getElementById('dashboard-recent-feedbacks');
    const recent = [...records]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    if (recent.length === 0) {
      container.innerHTML = '<div class="empty-state"><p>No feedback records found for this view yet.</p></div>';
      return;
    }

    container.innerHTML = recent
      .map((fb) => {
        const sent = getSentimentInfo(fb.rating);
        return `
          <div class="recent-fb-item" data-fb-id="${escapeHTML(fb.id)}">
            <div class="recent-fb-main">
              <div class="recent-fb-head">
                <span class="fb-id-code">${escapeHTML(fb.id)}</span>
                <strong>${escapeHTML(fb.title)}</strong>
                <span class="pill-badge purple">${escapeHTML(fb.category)}</span>
                <span class="pill-badge ${sent.badgeClass}">${sent.label}</span>
              </div>
              <p>${escapeHTML(fb.name)} (${escapeHTML(fb.email)}) — ${escapeHTML(fb.description)}</p>
            </div>
            <div class="recent-fb-right">
              <div>${renderStarsHTML(fb.rating)}</div>
              <span class="card-subtitle">${formatDateShort(fb.createdAt)}</span>
            </div>
          </div>
        `;
      })
      .join('');

    container.querySelectorAll('.recent-fb-item').forEach((row) => {
      row.addEventListener('click', () => openDetailModalById(row.getAttribute('data-fb-id')));
    });
  }

  function renderAdminUsersDirectory() {
    const users = UserStore.getAll();
    document.getElementById('admin-users-count').textContent = `${users.length} Accounts`;
    const tbody = document.getElementById('admin-users-tbody');
    tbody.innerHTML = users
      .map(
        (u) => `
      <tr>
        <td><strong>${escapeHTML(u.name)}</strong></td>
        <td>${escapeHTML(u.email)}</td>
        <td>${escapeHTML(u.phone)}</td>
        <td><span class="pill-badge ${u.role === 'admin' ? 'purple' : 'blue'}">${escapeHTML(u.role.toUpperCase())}</span></td>
        <td>${formatDateShort(u.createdAt)}</td>
      </tr>
    `
      )
      .join('');
  }

  // Helper to configure crisp HiDPI Canvas
  function prepareCanvas(canvas) {
    const parent = canvas.parentElement;
    const width = Math.max(260, parent.clientWidth);
    const height = Math.max(180, parent.clientHeight);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, width, height };
  }

  // Chart 1: Monthly Feedback Analysis (Area + Line + Points with Tooltip)
  function renderMonthlyChart(records) {
    const canvas = document.getElementById('monthly-chart');
    if (!canvas) return;
    const { ctx, width, height } = prepareCanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    // Build last 6 calendar months ending at latest feedback or current month
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        label: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        count: 0,
        sumRating: 0
      });
    }

    records.forEach((fb) => {
      const d = new Date(fb.createdAt);
      if (Number.isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const slot = months.find((m) => m.key === key);
      if (slot) {
        slot.count++;
        slot.sumRating += Number(fb.rating) || 0;
      }
    });

    const totalSix = months.reduce((acc, m) => acc + m.count, 0);
    document.getElementById('monthly-total-badge').textContent = `${totalSix} in Last 6 Months`;

    const pad = { top: 24, right: 24, bottom: 36, left: 38 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxVal = Math.max(4, ...months.map((m) => m.count));

    // Grid lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.font = '11px Inter, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';

    const steps = 4;
    for (let s = 0; s <= steps; s++) {
      const y = pad.top + (plotH * s) / steps;
      const val = Math.round(maxVal - (maxVal * s) / steps);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.fillText(String(val), pad.left - 8, y + 4);
    }

    // Coordinates
    const points = months.map((m, i) => {
      const x = pad.left + (months.length > 1 ? (plotW * i) / (months.length - 1) : plotW / 2);
      const y = pad.top + plotH - (m.count / maxVal) * plotH;
      return {
        x,
        y,
        label: m.label,
        count: m.count,
        avg: m.count > 0 ? (m.sumRating / m.count).toFixed(1) : '0.0'
      };
    });

    // Gradient Fill Area
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
    grad.addColorStop(0, 'rgba(37, 99, 235, 0.28)');
    grad.addColorStop(1, 'rgba(124, 58, 237, 0.02)');

    ctx.beginPath();
    ctx.moveTo(points[0].x, pad.top + plotH);
    points.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, pad.top + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    const lineGrad = ctx.createLinearGradient(pad.left, 0, width - pad.right, 0);
    lineGrad.addColorStop(0, '#2563eb');
    lineGrad.addColorStop(1, '#7c3aed');
    ctx.beginPath();
    points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Points & X-axis labels
    ctx.textAlign = 'center';
    points.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#7c3aed';
      ctx.stroke();

      ctx.fillStyle = '#475569';
      ctx.font = '11px Inter, sans-serif';
      ctx.fillText(p.label, p.x, height - 12);
    });

    // Interactive Tooltip
    const tooltip = document.getElementById('monthly-tooltip');
    canvas.onmousemove = (evt) => {
      const rect = canvas.getBoundingClientRect();
      const mx = evt.clientX - rect.left;
      let nearest = null;
      let minDist = Infinity;
      points.forEach((p) => {
        const d = Math.abs(mx - p.x);
        if (d < minDist) {
          minDist = d;
          nearest = p;
        }
      });
      if (nearest && minDist < 42) {
        tooltip.classList.remove('hidden');
        tooltip.innerHTML = `<strong>${nearest.label}</strong><br/>Submissions: ${nearest.count}<br/>Avg Rating: ${nearest.avg} ★`;
        tooltip.style.left = Math.min(width - 135, Math.max(8, nearest.x - 50)) + 'px';
        tooltip.style.top = Math.max(6, nearest.y - 62) + 'px';
      } else {
        tooltip.classList.add('hidden');
      }
    };
    canvas.onmouseleave = () => tooltip.classList.add('hidden');
  }

  // Chart 2: Positive vs Negative vs Neutral Donut
  function renderSentimentDonut(stats) {
    const canvas = document.getElementById('sentiment-chart');
    if (!canvas) return;
    const { ctx, width, height } = prepareCanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    document.getElementById('donut-center-count').textContent = stats.total;

    const segments = [
      { label: 'Positive (4–5 ★)', count: stats.positive, pct: stats.positivePct, color: '#10b981' },
      { label: 'Neutral (3 ★)', count: stats.neutral, pct: stats.neutralPct, color: '#f59e0b' },
      { label: 'Negative (1–2 ★)', count: stats.negative, pct: stats.negativePct, color: '#ef4444' }
    ];

    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) / 2 - 14;
    const lineW = 24;

    if (stats.total === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = lineW;
      ctx.stroke();
    } else {
      let startAngle = -Math.PI / 2;
      segments.forEach((seg) => {
        if (seg.count <= 0) return;
        const slice = (seg.count / stats.total) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, startAngle + slice);
        ctx.strokeStyle = seg.color;
        ctx.lineWidth = lineW;
        ctx.lineCap = 'butt';
        ctx.stroke();
        startAngle += slice;
      });
    }

    const legend = document.getElementById('sentiment-legend');
    legend.innerHTML = segments
      .map(
        (s) => `
      <div class="legend-item">
        <div class="legend-left">
          <span class="legend-dot" style="background:${s.color}"></span>
          <span>${s.label}</span>
        </div>
        <span class="legend-val">${s.count} (${s.pct}%)</span>
      </div>
    `
      )
      .join('');
  }

  // Chart 3: Category-Wise Bar Chart
  function renderCategoryChart(stats) {
    const canvas = document.getElementById('category-chart');
    if (!canvas) return;
    const { ctx, width, height } = prepareCanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    const items = CATEGORIES.map((c) => {
      const data = stats.byCategory[c.name] || { count: 0, avg: 0 };
      return {
        full: c.name,
        short: c.short,
        count: data.count,
        avg: data.avg
      };
    });

    const pad = { top: 20, right: 16, bottom: 42, left: 34 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxVal = Math.max(4, ...items.map((i) => i.count));

    // Horizontal grid lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.font = '11px Inter, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';

    for (let s = 0; s <= 4; s++) {
      const y = pad.top + (plotH * s) / 4;
      const val = Math.round(maxVal - (maxVal * s) / 4);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.fillText(String(val), pad.left - 8, y + 4);
    }

    const slotW = plotW / items.length;
    const barW = Math.min(34, slotW * 0.56);
    const barBoxes = [];

    items.forEach((item, i) => {
      const x = pad.left + i * slotW + (slotW - barW) / 2;
      const barH = (item.count / maxVal) * plotH;
      const y = pad.top + plotH - barH;

      const grad = ctx.createLinearGradient(0, y, 0, pad.top + plotH);
      grad.addColorStop(0, '#2563eb');
      grad.addColorStop(1, '#7c3aed');

      ctx.fillStyle = grad;
      const r = Math.min(6, barW / 2, barH);
      if (barH > 0) {
        ctx.beginPath();
        ctx.moveTo(x, pad.top + plotH);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.lineTo(x + barW - r, y);
        ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
        ctx.lineTo(x + barW, pad.top + plotH);
        ctx.closePath();
        ctx.fill();
      }

      // Count above bar
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(item.count), x + barW / 2, Math.max(12, y - 5));

      // Short X-label
      ctx.fillStyle = '#475569';
      ctx.font = '10.5px Inter, sans-serif';
      ctx.fillText(item.short, x + barW / 2, height - 14);

      barBoxes.push({ x, y: pad.top, w: barW, h: plotH, item });
    });

    // Tooltip on hover
    const tooltip = document.getElementById('category-tooltip');
    canvas.onmousemove = (evt) => {
      const rect = canvas.getBoundingClientRect();
      const mx = evt.clientX - rect.left;
      const hit = barBoxes.find((b) => mx >= b.x - 6 && mx <= b.x + b.w + 6);
      if (hit) {
        tooltip.classList.remove('hidden');
        tooltip.innerHTML = `<strong>${escapeHTML(hit.item.full)}</strong><br/>Feedbacks: ${hit.item.count}<br/>Avg Rating: ${hit.item.avg.toFixed(1)} ★`;
        tooltip.style.left = Math.min(width - 145, Math.max(8, hit.x - 30)) + 'px';
        tooltip.style.top = '12px';
      } else {
        tooltip.classList.add('hidden');
      }
    };
    canvas.onmouseleave = () => tooltip.classList.add('hidden');
  }

  function initDashboardControls() {
    document.querySelectorAll('#dashboard-scope-controls .scope-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#dashboard-scope-controls .scope-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.dashboardScope = btn.getAttribute('data-scope');
        renderDashboard();
      });
    });

    window.addEventListener('resize', () => {
      if (state.currentPage === 'dashboard' && !document.getElementById('app-view').classList.contains('hidden')) {
        renderDashboard();
      }
    });
  }

  // ========================================================================
  // 11. SEARCHABLE CATEGORY SELECTION & FEEDBACK SUBMISSION PAGE
  // ========================================================================
  function renderCategoryDropdown(queryText = '') {
    const listEl = document.getElementById('category-dropdown-list');
    const selectedVal = document.getElementById('fb-category-value').value;
    const q = queryText.trim().toLowerCase();

    const filtered = CATEGORIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
    );

    if (filtered.length === 0) {
      state.categoryHighlightIdx = -1;
      listEl.innerHTML = '<li class="category-no-results" role="option" aria-disabled="true">No categories found</li>';
      return;
    }

    if (state.categoryHighlightIdx >= filtered.length) {
      state.categoryHighlightIdx = 0;
    }

    listEl.innerHTML = filtered
      .map((c, idx) => {
        const isSel = c.name === selectedVal;
        const isHi = idx === state.categoryHighlightIdx;
        return `
          <li class="category-option ${isSel ? 'selected' : ''} ${isHi ? 'highlighted' : ''}"
              role="option"
              aria-selected="${isSel}"
              data-cat-name="${escapeHTML(c.name)}">
            <div>
              <div>${escapeHTML(c.name)}</div>
              <div class="category-option-sub">${escapeHTML(c.description)}</div>
            </div>
            ${isSel ? '<span class="pill-badge blue">Selected</span>' : ''}
          </li>
        `;
      })
      .join('');

    listEl.querySelectorAll('.category-option').forEach((opt) => {
      opt.addEventListener('mousedown', (e) => {
        e.preventDefault();
        selectCategory(opt.getAttribute('data-cat-name'));
      });
    });
  }

  function openCategoryDropdown(showAll = false) {
    const searchInput = document.getElementById('fb-category-search');
    const listEl = document.getElementById('category-dropdown-list');
    state.categoryDropdownOpen = true;
    searchInput.setAttribute('aria-expanded', 'true');
    listEl.classList.remove('hidden');
    renderCategoryDropdown(showAll ? '' : searchInput.value);
  }

  function closeCategoryDropdown() {
    const searchInput = document.getElementById('fb-category-search');
    const listEl = document.getElementById('category-dropdown-list');
    state.categoryDropdownOpen = false;
    state.categoryHighlightIdx = -1;
    searchInput.setAttribute('aria-expanded', 'false');
    listEl.classList.add('hidden');
  }

  function selectCategory(name) {
    const searchInput = document.getElementById('fb-category-search');
    const hiddenInput = document.getElementById('fb-category-value');
    const clearBtn = document.getElementById('category-clear-btn');

    searchInput.value = name;
    hiddenInput.value = name;
    clearBtn.classList.remove('hidden');
    setFieldError('fb-category-search', 'fb-category-error', '');
    closeCategoryDropdown();
  }

  function clearCategorySelection(openDropdownAfter = false) {
    const searchInput = document.getElementById('fb-category-search');
    const hiddenInput = document.getElementById('fb-category-value');
    const clearBtn = document.getElementById('category-clear-btn');

    searchInput.value = '';
    hiddenInput.value = '';
    clearBtn.classList.add('hidden');
    if (openDropdownAfter) {
      searchInput.focus();
      openCategoryDropdown(true);
    } else {
      closeCategoryDropdown();
    }
  }

  function updateStarUI(hoverValue = 0) {
    const activeVal = hoverValue > 0 ? hoverValue : state.ratingSelected;
    document.querySelectorAll('#star-rating-widget .star-btn').forEach((btn) => {
      const v = Number(btn.getAttribute('data-value'));
      btn.classList.toggle('hovered', hoverValue > 0 && v <= hoverValue);
      btn.classList.toggle('active', hoverValue === 0 && v <= state.ratingSelected);
    });
    const pill = document.getElementById('rating-display-text');
    if (activeVal > 0) {
      pill.textContent = RATING_LABELS[activeVal];
      pill.classList.add('selected');
    } else {
      pill.textContent = 'No rating selected';
      pill.classList.remove('selected');
    }
  }

  function resetFeedbackForm() {
    document.getElementById('feedback-form').reset();
    state.ratingSelected = 0;
    document.getElementById('fb-rating-value').value = '0';
    updateStarUI(0);
    clearCategorySelection(false);
    document.getElementById('fb-char-counter').textContent = '0 / 600';
    setAlert('submit-alert', '');
    ['fb-name', 'fb-email', 'fb-category-search', 'fb-title', 'fb-description'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('invalid');
    });
    ['fb-name-error', 'fb-email-error', 'fb-category-error', 'fb-rating-error', 'fb-title-error', 'fb-description-error'].forEach(
      (id) => {
        const el = document.getElementById(id);
        if (el) el.textContent = '';
      }
    );
    prefillUserForms();
  }

  function initSubmitFeedbackPage() {
    const wrap = document.getElementById('category-searchable-wrap');
    const searchInput = document.getElementById('fb-category-search');
    const searchIconBtn = document.getElementById('category-search-icon-btn');
    const chevronBtn = document.getElementById('category-chevron-btn');
    const clearBtn = document.getElementById('category-clear-btn');
    const hiddenCat = document.getElementById('fb-category-value');

    // Open showing all categories on click/focus or search icon click
    searchInput.addEventListener('focus', () => openCategoryDropdown(!hiddenCat.value || searchInput.value === hiddenCat.value));
    searchInput.addEventListener('click', () => openCategoryDropdown(searchInput.value === hiddenCat.value));

    searchIconBtn.addEventListener('click', () => {
      searchInput.focus();
      openCategoryDropdown(true);
    });

    chevronBtn.addEventListener('click', () => {
      if (state.categoryDropdownOpen) closeCategoryDropdown();
      else {
        searchInput.focus();
        openCategoryDropdown(true);
      }
    });

    clearBtn.addEventListener('click', () => clearCategorySelection(true));

    // Filter as user types
    searchInput.addEventListener('input', () => {
      // If user edits text after picking a category, clear committed value until re-selected
      if (hiddenCat.value && searchInput.value !== hiddenCat.value) {
        hiddenCat.value = '';
      }
      clearBtn.classList.toggle('hidden', searchInput.value.length === 0);
      state.categoryHighlightIdx = 0;
      openCategoryDropdown(false);
    });

    // Keyboard navigation
    searchInput.addEventListener('keydown', (e) => {
      const opts = Array.from(document.querySelectorAll('#category-dropdown-list .category-option'));
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!state.categoryDropdownOpen) openCategoryDropdown(false);
        if (opts.length > 0) {
          state.categoryHighlightIdx = (state.categoryHighlightIdx + 1) % opts.length;
          renderCategoryDropdown(searchInput.value === hiddenCat.value ? '' : searchInput.value);
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (opts.length > 0) {
          state.categoryHighlightIdx = (state.categoryHighlightIdx - 1 + opts.length) % opts.length;
          renderCategoryDropdown(searchInput.value === hiddenCat.value ? '' : searchInput.value);
        }
      } else if (e.key === 'Enter' && state.categoryDropdownOpen) {
        e.preventDefault();
        if (opts.length > 0) {
          const target = opts[Math.max(0, state.categoryHighlightIdx)];
          if (target) selectCategory(target.getAttribute('data-cat-name'));
        }
      } else if (e.key === 'Escape') {
        closeCategoryDropdown();
      }
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!wrap.contains(e.target)) {
        closeCategoryDropdown();
      }
    });

    // Interactive Star Rating Widget
    const starBtns = document.querySelectorAll('#star-rating-widget .star-btn');
    starBtns.forEach((btn) => {
      const val = Number(btn.getAttribute('data-value'));
      btn.addEventListener('mouseenter', () => updateStarUI(val));
      btn.addEventListener('mouseleave', () => updateStarUI(0));
      btn.addEventListener('click', () => {
        state.ratingSelected = val;
        document.getElementById('fb-rating-value').value = String(val);
        setFieldError('', 'fb-rating-error', '');
        updateStarUI(0);
      });
    });

    // Character Counter
    const descInput = document.getElementById('fb-description');
    descInput.addEventListener('input', () => {
      document.getElementById('fb-char-counter').textContent = `${descInput.value.length} / 600`;
    });

    // Reset Button
    document.getElementById('fb-reset-btn').addEventListener('click', (e) => {
      e.preventDefault();
      resetFeedbackForm();
    });

    // Submit Feedback Form
    document.getElementById('feedback-form').addEventListener('submit', (e) => {
      e.preventDefault();
      setAlert('submit-alert', '');

      const name = document.getElementById('fb-name').value.trim();
      const email = document.getElementById('fb-email').value.trim();
      const typedCat = document.getElementById('fb-category-search').value.trim();
      let category = document.getElementById('fb-category-value').value.trim();
      const rating = Number(document.getElementById('fb-rating-value').value);
      const title = document.getElementById('fb-title').value.trim();
      const description = document.getElementById('fb-description').value.trim();

      // Match exact typed category name if user typed it completely
      if (!category && typedCat) {
        const exactMatch = CATEGORY_NAMES.find((c) => c.toLowerCase() === typedCat.toLowerCase());
        if (exactMatch) {
          category = exactMatch;
          selectCategory(exactMatch);
        }
      }

      let valid = true;

      if (!name || name.length < 2) {
        setFieldError('fb-name', 'fb-name-error', 'Please enter your full name.');
        valid = false;
      } else {
        setFieldError('fb-name', 'fb-name-error', '');
      }

      if (!email || !isValidEmail(email)) {
        setFieldError('fb-email', 'fb-email-error', 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldError('fb-email', 'fb-email-error', '');
      }

      if (!category || !CATEGORY_NAMES.includes(category)) {
        setFieldError('fb-category-search', 'fb-category-error', 'Please search and select one of the 8 valid categories.');
        valid = false;
      } else {
        setFieldError('fb-category-search', 'fb-category-error', '');
      }

      if (!rating || rating < 1 || rating > 5) {
        setFieldError('', 'fb-rating-error', 'Please select a star rating between 1 and 5.');
        valid = false;
      } else {
        setFieldError('', 'fb-rating-error', '');
      }

      if (!title || title.length < 3) {
        setFieldError('fb-title', 'fb-title-error', 'Feedback title is required (min 3 characters).');
        valid = false;
      } else {
        setFieldError('fb-title', 'fb-title-error', '');
      }

      if (!description || description.length < 10) {
        setFieldError('fb-description', 'fb-description-error', 'Please enter a detailed description (min 10 characters).');
        valid = false;
      } else {
        setFieldError('fb-description', 'fb-description-error', '');
      }

      if (!valid) {
        setAlert('submit-alert', 'Please fix the highlighted validation errors before submitting.', 'error');
        return;
      }

      const saved = FeedbackStore.add({ name, email, title, description, category, rating });

      // Clear form and refill logged-in user identity
      resetFeedbackForm();

      // Show Thank You Modal
      document.getElementById('ty-id').textContent = saved.id;
      document.getElementById('ty-category').textContent = saved.category;
      document.getElementById('ty-rating').textContent = `${saved.rating} ★`;
      document.getElementById('ty-date').textContent = formatDateTime(saved.createdAt);
      openModal('thankyou-modal');

      showToast('Feedback Recorded', `${saved.id} saved permanently in read-only ledger.`, 'success');
    });
  }

  // ========================================================================
  // 12. VIEW FEEDBACK PAGE (STRICTLY READ-ONLY TABLE, SEARCH, FILTER, SORT)
  // ========================================================================
  function populateViewCategoryFilter() {
    const select = document.getElementById('view-category-filter');
    select.innerHTML =
      '<option value="all">All Categories</option>' +
      CATEGORY_NAMES.map((c) => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join('');
  }

  function getFilteredAndSortedFeedbacks() {
    const all = [...FeedbackStore.getAll()];
    const { search, category, rating, sort } = state.viewFilters;
    const q = search.trim().toLowerCase();

    const filtered = all.filter((fb) => {
      if (q) {
        const hay = `${fb.id} ${fb.name} ${fb.email} ${fb.title}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (category !== 'all' && fb.category !== category) return false;
      if (rating !== 'all') {
        if (rating === 'positive' && fb.rating < 4) return false;
        else if (rating === 'neutral' && fb.rating !== 3) return false;
        else if (rating === 'negative' && fb.rating > 2) return false;
        else if (['1', '2', '3', '4', '5'].includes(rating) && fb.rating !== Number(rating)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sort === 'date-asc') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sort === 'rating-desc') return b.rating - a.rating || new Date(b.createdAt) - new Date(a.createdAt);
      if (sort === 'rating-asc') return a.rating - b.rating || new Date(b.createdAt) - new Date(a.createdAt);
      return new Date(b.createdAt) - new Date(a.createdAt); // default: date-desc (most recent first)
    });

    return { totalAll: all.length, filtered };
  }

  function renderViewFeedbackPage() {
    const { totalAll, filtered } = getFilteredAndSortedFeedbacks();
    document.getElementById('view-total-count').textContent = `${totalAll} Total`;

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (state.viewFilters.page > totalPages) state.viewFilters.page = totalPages;

    const startIdx = (state.viewFilters.page - 1) * PAGE_SIZE;
    const pageRows = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    const tbody = document.getElementById('feedback-table-tbody');
    const emptyEl = document.getElementById('view-empty-state');
    const showingText = document.getElementById('view-showing-text');

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.classList.remove('hidden');
      showingText.textContent = `Showing 0 of ${totalAll} records`;
      document.getElementById('pagination-bar').innerHTML = '';
      return;
    }

    emptyEl.classList.add('hidden');
    showingText.textContent = `Showing ${startIdx + 1}–${startIdx + pageRows.length} of ${filtered.length} matching records (${totalAll} total)`;

    tbody.innerHTML = pageRows
      .map(
        (fb) => `
      <tr data-fb-id="${escapeHTML(fb.id)}" title="Click to view full read-only feedback">
        <td><span class="fb-id-code">${escapeHTML(fb.id)}</span></td>
        <td><strong>${escapeHTML(fb.name)}</strong></td>
        <td>${escapeHTML(fb.email)}</td>
        <td><strong>${escapeHTML(fb.title)}</strong></td>
        <td><div class="td-desc-snippet">${escapeHTML(fb.description)}</div></td>
        <td><span class="pill-badge purple">${escapeHTML(fb.category)}</span></td>
        <td>${renderStarsHTML(fb.rating)}</td>
        <td style="white-space:nowrap">${formatDateTime(fb.createdAt)}</td>
      </tr>
    `
      )
      .join('');

    tbody.querySelectorAll('tr').forEach((tr) => {
      tr.addEventListener('click', () => openDetailModalById(tr.getAttribute('data-fb-id')));
    });

    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    const bar = document.getElementById('pagination-bar');
    if (totalPages <= 1) {
      bar.innerHTML = '';
      return;
    }
    const cur = state.viewFilters.page;
    let btns = `<button type="button" class="page-btn" data-p="${cur - 1}" ${cur === 1 ? 'disabled' : ''}>Prev</button>`;
    for (let p = 1; p <= totalPages; p++) {
      btns += `<button type="button" class="page-btn ${p === cur ? 'active' : ''}" data-p="${p}">${p}</button>`;
    }
    btns += `<button type="button" class="page-btn" data-p="${cur + 1}" ${cur === totalPages ? 'disabled' : ''}>Next</button>`;

    bar.innerHTML = `
      <span class="card-subtitle">Page ${cur} of ${totalPages}</span>
      <div class="page-buttons">${btns}</div>
    `;

    bar.querySelectorAll('.page-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = Number(btn.getAttribute('data-p'));
        if (p >= 1 && p <= totalPages) {
          state.viewFilters.page = p;
          renderViewFeedbackPage();
        }
      });
    });
  }

  function exportReadOnlyCSV() {
    const { filtered } = getFilteredAndSortedFeedbacks();
    if (filtered.length === 0) {
      showToast('Nothing to Export', 'No feedback records match the current filter.', 'info');
      return;
    }
    const headers = ['Feedback ID', 'Name', 'Email', 'Title', 'Description', 'Category', 'Star Rating', 'Submission Date'];
    const escapeCSV = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = [
      headers.map(escapeCSV).join(','),
      ...filtered.map((fb) =>
        [fb.id, fb.name, fb.email, fb.title, fb.description, fb.category, fb.rating, formatDateTime(fb.createdAt)]
          .map(escapeCSV)
          .join(',')
      )
    ];

    const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `FeedPulse_Feedback_Records_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('CSV Exported', `Exported ${filtered.length} read-only feedback records.`, 'success');
  }

  function initViewFeedbackControls() {
    populateViewCategoryFilter();

    document.getElementById('view-search-input').addEventListener('input', (e) => {
      state.viewFilters.search = e.target.value;
      state.viewFilters.page = 1;
      renderViewFeedbackPage();
    });

    document.getElementById('view-category-filter').addEventListener('change', (e) => {
      state.viewFilters.category = e.target.value;
      state.viewFilters.page = 1;
      renderViewFeedbackPage();
    });

    document.getElementById('view-rating-filter').addEventListener('change', (e) => {
      state.viewFilters.rating = e.target.value;
      state.viewFilters.page = 1;
      renderViewFeedbackPage();
    });

    document.getElementById('view-sort-select').addEventListener('change', (e) => {
      state.viewFilters.sort = e.target.value;
      state.viewFilters.page = 1;
      renderViewFeedbackPage();
    });

    document.getElementById('view-clear-filters').addEventListener('click', () => {
      state.viewFilters = { search: '', category: 'all', rating: 'all', sort: 'date-desc', page: 1 };
      document.getElementById('view-search-input').value = '';
      document.getElementById('view-category-filter').value = 'all';
      document.getElementById('view-rating-filter').value = 'all';
      document.getElementById('view-sort-select').value = 'date-desc';
      renderViewFeedbackPage();
    });

    document.getElementById('export-csv-btn').addEventListener('click', exportReadOnlyCSV);
  }

  // ========================================================================
  // 13. CATEGORIES PAGE
  // ========================================================================
  function renderCategoriesPage() {
    const all = FeedbackStore.getAll();
    const stats = FeedbackStore.computeStats(all);
    const grid = document.getElementById('categories-cards-grid');

    grid.innerHTML = CATEGORIES.map((cat) => {
      const catStat = stats.byCategory[cat.name] || { count: 0, avg: 0 };
      const isSelected = state.selectedCategoryCard === cat.name;
      return `
        <article class="category-card ${isSelected ? 'selected' : ''}" data-category-card="${escapeHTML(cat.name)}">
          <div>
            <div class="category-card-top">
              <div class="pillar-icon ${cat.color} sm">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
              </div>
              <span class="pill-badge ${cat.color}">${catStat.count} Submissions</span>
            </div>
            <h3 style="margin-top:12px;">${escapeHTML(cat.name)}</h3>
            <p>${escapeHTML(cat.description)}</p>
          </div>
          <div class="category-card-metrics">
            <span>Avg Rating: <strong>${catStat.avg.toFixed(1)} ★</strong></span>
            <span class="text-link-btn">View Records →</span>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('.category-card').forEach((card) => {
      card.addEventListener('click', () => {
        state.selectedCategoryCard = card.getAttribute('data-category-card');
        renderCategoriesPage();
        renderCategorySelectedRecords(state.selectedCategoryCard, all);
      });
    });

    if (state.selectedCategoryCard) {
      renderCategorySelectedRecords(state.selectedCategoryCard, all);
    } else {
      document.getElementById('category-records-panel').classList.add('hidden');
    }
  }

  function renderCategorySelectedRecords(categoryName, allRecords) {
    const panel = document.getElementById('category-records-panel');
    const listEl = document.getElementById('category-records-list');
    const matching = allRecords
      .filter((f) => f.category === categoryName)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    document.getElementById('selected-category-title').textContent = `${categoryName} — Feedback Records (${matching.length})`;
    document.getElementById('selected-category-subtitle').textContent =
      `Strictly read-only feedback records under ${categoryName}`;
    panel.classList.remove('hidden');

    if (matching.length === 0) {
      listEl.innerHTML = `<div class="empty-state"><p>No feedback submitted under "${escapeHTML(categoryName)}" yet.</p></div>`;
    } else {
      listEl.innerHTML = matching
        .map((fb) => {
          const sent = getSentimentInfo(fb.rating);
          return `
            <article class="cat-record-item" data-fb-id="${escapeHTML(fb.id)}">
              <div class="cat-record-top">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <span class="fb-id-code">${escapeHTML(fb.id)}</span>
                  <span class="pill-badge ${sent.badgeClass}">${sent.label}</span>
                  <span class="immutable-chip">Read-Only</span>
                </div>
                ${renderStarsHTML(fb.rating)}
              </div>
              <h4>${escapeHTML(fb.title)}</h4>
              <p>${escapeHTML(fb.description)}</p>
              <div class="cat-record-meta">
                <span><strong>Submitted by:</strong> ${escapeHTML(fb.name)} (${escapeHTML(fb.email)})</span>
                <span><strong>Date:</strong> ${formatDateTime(fb.createdAt)}</span>
              </div>
            </article>
          `;
        })
        .join('');

      listEl.querySelectorAll('.cat-record-item').forEach((item) => {
        item.style.cursor = 'pointer';
        item.addEventListener('click', () => openDetailModalById(item.getAttribute('data-fb-id')));
      });
    }

    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function initCategoriesControls() {
    document.getElementById('close-category-panel-btn').addEventListener('click', () => {
      state.selectedCategoryCard = null;
      document.getElementById('category-records-panel').classList.add('hidden');
      renderCategoriesPage();
    });
  }

  // ========================================================================
  // 14. CONTACT US PAGE
  // ========================================================================
  function initContactPage() {
    document.getElementById('contact-form').addEventListener('submit', (e) => {
      e.preventDefault();
      setAlert('contact-alert', '');

      const name = document.getElementById('contact-name').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const subject = document.getElementById('contact-subject').value.trim();
      const message = document.getElementById('contact-message').value.trim();

      let valid = true;

      if (!name || name.length < 2) {
        setFieldError('contact-name', 'contact-name-error', 'Please enter your name.');
        valid = false;
      } else {
        setFieldError('contact-name', 'contact-name-error', '');
      }

      if (!email || !isValidEmail(email)) {
        setFieldError('contact-email', 'contact-email-error', 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldError('contact-email', 'contact-email-error', '');
      }

      if (!subject || subject.length < 3) {
        setFieldError('contact-subject', 'contact-subject-error', 'Please enter a subject.');
        valid = false;
      } else {
        setFieldError('contact-subject', 'contact-subject-error', '');
      }

      if (!message || message.length < 10) {
        setFieldError('contact-message', 'contact-message-error', 'Message must be at least 10 characters.');
        valid = false;
      } else {
        setFieldError('contact-message', 'contact-message-error', '');
      }

      if (!valid) return;

      const inquiries = safeParseJSON(localStorage.getItem(STORAGE_KEYS.CONTACTS), []);
      inquiries.push({
        id: 'MSG-' + Date.now(),
        name,
        email,
        subject,
        message,
        createdAt: new Date().toISOString()
      });
      localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(inquiries));

      document.getElementById('contact-subject').value = '';
      document.getElementById('contact-message').value = '';

      setAlert('contact-alert', 'Thank you! Your message has been submitted successfully. Our team will respond shortly.', 'success');
      showToast('Message Sent', 'Your contact inquiry has been recorded.', 'success');
    });
  }

  // ========================================================================
  // 15. MODALS (READ-ONLY DETAILS, THANK YOU, FORGOT PASSWORD)
  // ========================================================================
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  function openDetailModalById(fbId) {
    const fb = FeedbackStore.getAll().find((item) => item.id === fbId);
    if (!fb) return;

    document.getElementById('detail-fb-id').textContent = fb.id;
    document.getElementById('detail-modal-title').textContent = fb.title;
    document.getElementById('detail-name').textContent = fb.name;
    document.getElementById('detail-email').textContent = fb.email;
    document.getElementById('detail-category').textContent = fb.category;
    document.getElementById('detail-rating').innerHTML = `${renderStarsHTML(fb.rating)} (${fb.rating}/5)`;
    document.getElementById('detail-date').textContent = formatDateTime(fb.createdAt);
    document.getElementById('detail-description').textContent = fb.description;

    openModal('detail-modal');
  }

  function initModals() {
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });

    document.querySelectorAll('.modal-overlay').forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal(overlay.id);
      });
    });

    document.getElementById('ty-view-records-btn').addEventListener('click', () => {
      closeModal('thankyou-modal');
      navigateTo('view');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay:not(.hidden)').forEach((m) => closeModal(m.id));
      }
    });
  }

  // ========================================================================
  // 16. BOOTSTRAP
  // ========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    seedInitialData();
    initAuthEvents();
    initNavigation();
    initDashboardControls();
    initSubmitFeedbackPage();
    initViewFeedbackControls();
    initCategoriesControls();
    initContactPage();
    initModals();

    const activeUser = loadSession();
    if (activeUser) {
      enterApp(activeUser);
    } else {
      showAuthView('login');
    }
  });
})();
