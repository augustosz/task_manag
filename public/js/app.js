(function(){
  const tokenKey = 'token';
  const $ = (sel) => document.querySelector(sel);

  function getToken(){ return localStorage.getItem(tokenKey); }
  function setToken(t){ localStorage.setItem(tokenKey, t); }
  function clearToken(){ localStorage.removeItem(tokenKey); }

  async function api(path, opts={}){
    const headers = Object.assign({ 'Content-Type':'application/json' }, opts.headers || {});
    const t = getToken();
    if (t) headers['Authorization'] = 'Bearer ' + t;
    const res = await fetch(path, Object.assign({}, opts, { headers }));
    if (!res.ok) throw new Error((await res.text()) || 'Error');
    const ct = res.headers.get('content-type')||'';
    return ct.includes('application/json') ? res.json() : res.text();
  }

  function on(el, ev, fn){ if(el) el.addEventListener(ev, fn); }

  // Global logout button
  on($('#logoutBtn'), 'click', () => { clearToken(); window.location.href = '/login'; });

  // Route guards (simple)
  const path = window.location.pathname;
  // Hide navbar on login or when not authenticated
  const nav = $('#mainNavbar');
  if (nav && (path === '/login' || !getToken())) {
    nav.style.display = 'none';
  }
  if (path !== '/login' && !getToken()) {
    // allow static assets
    if (!path.startsWith('/css') && !path.startsWith('/js')) {
      window.location.href = '/login';
      return;
    }
  }
  if (path === '/login' && getToken()) {
    window.location.href = '/dashboard';
    return;
  }

  // Login page logic
  on($('#loginBtn'), 'click', async () => {
    try {
      const email = $('#email').value.trim();
      const password = $('#password').value;
      const resp = await api('/api/auth/login', { method:'POST', body: JSON.stringify({ email, password }) });
      setToken(resp.token);
      window.location.href = '/dashboard';
    } catch (e) {
      alert('Login fallido: ' + e.message);
    }
  });

  // Dashboard (tasks listing)
  async function loadTasks(){
    const container = $('#tasksContainer');
    if (!container) return;
    try {
      const tasks = await api('/api/tasks');
      container.innerHTML = '';
      if (!tasks.length) {
        container.innerHTML = '<div class="text-muted">No hay tareas</div>';
        return;
      }
      for (const t of tasks) {
        const col = document.createElement('div');
        col.className = 'col-md-4';
        col.innerHTML = `
          <div class="card h-100 d-flex">
            <div class="card-body d-flex flex-column">
              <h5 class="card-title text-ellipsis" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</h5>
              <p class="card-text text-clamp-3" title="${escapeHtml(t.description||'')}">${escapeHtml(t.description||'')}</p>
              <div class="mt-auto d-flex gap-2 align-items-center pt-2">
                <span class="badge bg-secondary">${t.status}</span>
                <span class="badge bg-info">${t.priority}</span>
              </div>
            </div>
            <div class="card-footer d-flex justify-content-end align-items-center flex-wrap gap-2">
                <a class="btn btn-sm btn-outline-primary" href="/tasks/${t.id}/edit">Editar</a>
                <button class="btn btn-sm btn-outline-danger" data-delete="${t.id}">Eliminar</button>
            </div>
          </div>`;
        container.appendChild(col);
      }
      container.addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-delete]');
        if (!btn) return;
        const id = btn.getAttribute('data-delete');
        if (!confirm('¿Eliminar tarea?')) return;
        try {
          await api(`/api/tasks/${id}`, { method:'DELETE' });
          loadTasks();
        } catch (err) { alert('Error eliminando: ' + err.message); }
      });
    } catch (e) {
      console.error(e); alert('No se pudieron cargar las tareas');
    }
  }

  // Task form (create/edit)
  async function setupTaskForm(){
    const form = $('#taskForm');
    if (!form) return;
    const mode = form.getAttribute('data-mode');
    const taskId = form.getAttribute('data-task-id');
    if (mode === 'edit' && taskId) {
      try {
        const t = await api(`/api/tasks/${taskId}`);
        $('#title').value = t.title || '';
        $('#description').value = t.description || '';
        $('#status').value = t.status || 'todo';
        $('#priority').value = t.priority || 'medium';
        if (t.due_date) $('#due_date').value = (new Date(t.due_date)).toISOString().slice(0,10);
      } catch (e) {
        alert('No se pudo cargar la tarea');
      }
    }
    on(form, 'submit', async (ev) => {
      ev.preventDefault();
      const payload = {
        title: $('#title').value.trim(),
        description: $('#description').value.trim(),
        status: $('#status').value,
        priority: $('#priority').value,
        due_date: $('#due_date').value ? new Date($('#due_date').value).toISOString() : null,
      };
      try {
        if (mode === 'edit' && taskId) {
          await api(`/api/tasks/${taskId}`, { method:'PATCH', body: JSON.stringify(payload) });
        } else {
          await api('/api/tasks', { method:'POST', body: JSON.stringify(payload) });
        }
        window.location.href = '/dashboard';
      } catch (e) { alert('Error guardando tarea: ' + e.message); }
    });
  }

  // Profile page
  async function loadProfile(){
    const form = $('#profileForm'); if (!form) return;
    try {
      const me = await api('/api/users/profile');
      $('#nombre').value = me.nombre || '';
      $('#email').value = me.email || '';
    } catch (e) { console.error(e); }
    on(form, 'submit', async (ev) => {
      ev.preventDefault();
      try {
        await api('/api/users/profile', { method:'PATCH', body: JSON.stringify({ nombre: $('#nombre').value.trim() }) });
        alert('Perfil actualizado');
      } catch (e) { alert('Error actualizando perfil: ' + e.message); }
    });
  }

  // Change password page
  function setupChangePassword(){
    const form = $('#changePasswordForm'); if (!form) return;
    on(form, 'submit', async (ev) => {
      ev.preventDefault();
      const currentPassword = $('#currentPassword').value;
      const newPassword = $('#newPassword').value;
      try {
        await api('/api/users/change-password', { method:'POST', body: JSON.stringify({ currentPassword, newPassword }) });
        alert('Contraseña actualizada');
        form.reset();
      } catch (e) { alert('Error: ' + e.message); }
    });
  }

  function escapeHtml(s){
    return String(s).replace(/[&<>"]+/g, (c)=>({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'
    }[c]));
  }

  // Init per page
  loadTasks();
  setupTaskForm();
  loadProfile();
  setupChangePassword();
})();
