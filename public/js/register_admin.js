document.getElementById('regAdminForm').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target;
  const out = document.getElementById('result');
  out.innerHTML = '';
  const payload = { email: form.email.value.trim(), password: form.password.value };
  try {
    const res = await fetch('/api/admin/register', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      out.innerHTML = `<p class="success">Admin registered. You can now <a href="/login.html">login</a>.</p>`;
      form.reset();
    } else {
      out.innerHTML = `<p class="error">${data.error || 'Failed to register (server error)'}</p>`;
    }
  } catch (err) {
    out.innerHTML = `<p class="error">Network error: ${err.message}</p>`;
  }
});
