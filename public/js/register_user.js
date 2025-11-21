document.getElementById('regUserForm').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target;
  const out = document.getElementById('result');
  out.innerHTML = '';
  const payload = { firstName: form.firstName.value.trim(), lastName: form.lastName.value.trim(), email: form.email.value.trim() };
  try {
    const res = await fetch('/api/users/register', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      out.innerHTML = `<p class="success">Your API Key: <code>${data.apiKey || ''}</code></p><p>Save it now — it won't be shown again.</p>`;
      form.reset();
    } else {
      out.innerHTML = `<p class="error">${data.error || 'Registration failed (server error)'}</p>`;
    }
  } catch (err) {
    out.innerHTML = `<p class="error">Network error: ${err.message}</p>`;
  }
});
