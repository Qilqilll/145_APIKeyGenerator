async function checkAuth() {
  const res = await fetch('/api/admin/me');
  const data = await res.json();
  if (!data.isAdmin) {
    window.location.href = '/login.html';
    return false;
  }
  return true;
}

async function loadUsers() {
  try {
    const res = await fetch('/api/users');
    if (!res.ok) {
      document.getElementById('users').innerHTML = '<p class="error">Unable to load users (server error)</p>';
      return;
    }
    const data = await res.json();
  if (!data.users || !data.users.length) {
    document.getElementById('users').innerHTML = '<p>No users yet.</p>';
    return;
  }
  const rows = data.users.map(u => `
    <tr>
      <td>${escapeHtml(u.first_name)} ${escapeHtml(u.last_name)}</td>
      <td>${escapeHtml(u.email)}</td>
      <td><code>${escapeHtml(u.api_key)}</code></td>
      <td>${escapeHtml(u.created_at)}</td>
      <td><button data-id="${u.id}" class="del">Delete</button></td>
    </tr>
  `).join('');
  document.getElementById('users').innerHTML = `<table><thead><tr><th>Name</th><th>Email</th><th>API Key</th><th>Created</th><th>Action</th></tr></thead><tbody>${rows}</tbody></table>`;
  document.querySelectorAll('.del').forEach(btn => btn.addEventListener('click', onDelete));
  } catch (err) {
    document.getElementById('users').innerHTML = `<p class="error">Network error: ${err.message}</p>`;
  }
}

function escapeHtml(s) {
  if (!s) return '';
  return s.replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','\'':'&#39;','"':'&quot;'}[c]));
}

async function onDelete(e) {
  const id = e.currentTarget.dataset.id;
  if (!confirm('Delete this user?')) return;
  const res = await fetch('/api/users/' + id, { method: 'DELETE' });
  if (res.ok) {
    loadUsers();
  } else {
    alert('Failed to delete');
  }
}

(async () => {
  if (await checkAuth()) loadUsers();
})();
