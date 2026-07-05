const AeroAuth = (() => {
  const TOKEN_KEY = 'aero_token';
  const USER_KEY = 'aero_user';

  const login = async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        return true;
      }
      return false;
    } catch (e) {
      console.error('Login error', e);
      return false;
    }
  };

  const register = async (name, email, password, role) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        return true;
      }
      return false;
    } catch (e) {
      console.error('Registration error', e);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    window.location.href = 'index.html';
  };

  const isAuthenticated = () => {
    return !!localStorage.getItem(TOKEN_KEY);
  };

  const getToken = () => {
    return localStorage.getItem(TOKEN_KEY);
  };

  const getUser = () => {
    const userJson = localStorage.getItem(USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  };

  const getUserRole = () => {
    const user = getUser();
    return user ? user.role : null;
  };

  const getUserName = () => {
    const user = getUser();
    return user ? user.name : null;
  };

  // Setup navbar dynamically at load
  const setupNav = () => {
    const authBtnContainer = document.getElementById('auth-btn-container');
    const adminNavLink = document.getElementById('admin-nav-link');
    
    if (adminNavLink && getUserRole() === 'admin') {
      adminNavLink.style.display = 'inline-block';
    }

    if (authBtnContainer) {
      if (isAuthenticated()) {
        authBtnContainer.innerHTML = `
          <div style="display:flex; align-items:center; gap: 1rem;">
            <span style="font-size:0.9rem; color:var(--text-muted);">Hi, <strong style="color:var(--text-main);">${getUserName()}</strong></span>
            <button onclick="AeroAuth.logout()" class="btn btn-secondary" style="padding: 0.5rem 1rem; font-size:0.85rem;">Logout</button>
          </div>
        `;
      } else {
        authBtnContainer.innerHTML = `
          <a href="login.html" class="btn btn-primary" style="padding: 0.5rem 1.2rem; font-size:0.85rem;">Login</a>
        `;
      }
    }
  };

  // Run navbar setup once loaded
  document.addEventListener('DOMContentLoaded', setupNav);

  return {
    login,
    register,
    logout,
    isAuthenticated,
    getToken,
    getUser,
    getUserRole,
    getUserName,
    setupNav
  };
})();
