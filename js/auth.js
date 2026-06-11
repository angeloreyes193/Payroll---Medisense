// auth.js — Authentication module for Payroll Tracker
// Credentials are stored here for demo; in production, use a backend with hashed passwords.

const AUTH = {
  users: [
    { username: "admin",   password: "Admin@2025",  role: "admin",   name: "Administrator" },
    { username: "hr",      password: "HR@2025",     role: "hr",      name: "HR Officer" },
    { username: "payroll", password: "Pay@2025",    role: "payroll", name: "Payroll Staff" },
  ],

  SESSION_KEY: "ptt_session",

  login(username, password) {
    const user = this.users.find(
      u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );
    if (user) {
      const session = {
        username: user.username,
        name: user.name,
        role: user.role,
        loginTime: new Date().toISOString(),
      };
      sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
      return { success: true, user: session };
    }
    return { success: false, message: "Invalid username or password." };
  },

  logout() {
    sessionStorage.removeItem(this.SESSION_KEY);
    window.location.href = "index.html";
  },

  getSession() {
    const raw = sessionStorage.getItem(this.SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  requireAuth() {
    const session = this.getSession();
    if (!session) {
      window.location.href = "index.html";
      return null;
    }
    return session;
  },
};
