// Admin view of submitted briefs. Password is kept in sessionStorage for this tab only.
const KEY = 'admin-password';
const loginForm = document.getElementById('login-form');
const passwordInput = document.getElementById('admin-password');
const statusEl = document.getElementById('status');
const list = document.getElementById('briefs');

function setStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.classList.toggle('error', isError);
}

function field(label, value) {
  const span = document.createElement('span');
  span.textContent = `${label}: ${value || '—'}`;
  return span;
}

function renderBriefs(briefs) {
  list.replaceChildren();
  if (!briefs.length) {
    setStatus('No briefs yet.');
    return;
  }
  setStatus(`${briefs.length} brief${briefs.length === 1 ? '' : 's'}`);

  for (const b of briefs) {
    const card = document.createElement('article');
    card.className = 'brief';

    const meta = document.createElement('div');
    meta.className = 'brief__meta';
    const who = document.createElement('span');
    who.className = 'brief__name';
    who.textContent = b.brand ? `${b.name} (${b.brand})` : b.name || 'unnamed';
    const email = document.createElement('a');
    email.href = `mailto:${encodeURIComponent(String(b.email || ''))}`;
    email.textContent = b.email || '';
    const when = document.createElement('span');
    when.textContent = b.submittedAt ? new Date(b.submittedAt).toLocaleString() : '';
    meta.append(who, email, when);

    const tags = document.createElement('div');
    tags.className = 'brief__tags';
    tags.append(field('services', b.services), document.createTextNode('  ·  '), field('timeline', b.timeline));

    const message = document.createElement('p');
    message.className = 'brief__message';
    message.textContent = b.message || '(no brief text)';

    card.append(meta, tags, message);
    list.append(card);
  }
}

async function load(password) {
  setStatus('Loading…');
  const res = await fetch('/api/briefs', { headers: { 'x-admin-password': password } });
  if (res.status === 401) {
    sessionStorage.removeItem(KEY);
    loginForm.hidden = false;
    passwordInput.value = '';
    passwordInput.focus();
    setStatus(password ? 'Wrong password.' : 'Enter the admin password.', !!password);
    return;
  }
  if (!res.ok) {
    setStatus('Could not load briefs. Check the server logs and env vars.', true);
    return;
  }
  const data = await res.json();
  sessionStorage.setItem(KEY, password);
  loginForm.hidden = true;
  renderBriefs(data.briefs || []);
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  load(passwordInput.value);
});

const saved = sessionStorage.getItem(KEY);
if (saved) {
  load(saved);
} else {
  loginForm.hidden = false;
  setStatus('Enter the admin password.');
  passwordInput.focus();
}
