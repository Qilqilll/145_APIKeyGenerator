document.getElementById('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const msg = document.getElementById('msg');
  msg.textContent = '';
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ email, password })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      window.location.href = '/dashboard.html';
    } else {
      msg.textContent = data.error || 'Login failed (server error)';
    }
  } catch (err) {
    msg.textContent = `Network error: ${err.message}`;
  }
});
