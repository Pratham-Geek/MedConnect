(() => {
  const root = document.querySelector('#app');
  const renderPage = window.HSP.go;
  let doctorSignedIn = false;
  let doctorProfile = null;
  let isRegistration = false;

  function showLogin() {
    const page = root.querySelector('main');
    if (!page) return;

    page.outerHTML = `
      <main class="hp-page">
        <div class="hp-breadcrumb">Clinician Portal / Doctor login</div>
        <h1>Doctor portal login</h1>
        <p>Sign in with your registered doctor account.</p>
        <form class="hp-panel hp-form doctor-login-card">
          <label for="doctor-demo-email">Email address</label>
          <input id="doctor-demo-email" name="email" type="email" autocomplete="username" required>
          <label for="doctor-demo-password">Password</label>
          <input id="doctor-demo-password" name="password" type="password" autocomplete="current-password" required minlength="8">
          <p class="doctor-login-message" role="status" aria-live="polite"></p>
          <button class="hp-button" type="submit">Sign in to doctor portal</button>
          <p style="text-align:center;font-size:13px;margin-top:14px">
            <button type="button" class="hp-link" id="doctor-register-toggle" style="border:0;background:none;color:#00549f;font-weight:bold;cursor:pointer">
              Register a doctor account
            </button>
          </p>
        </form>
      </main>`;

    const form = root.querySelector('.doctor-login-card');
    root.querySelector('#doctor-register-toggle').addEventListener('click', showRegistration);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const message = form.querySelector('.doctor-login-message');
      const submit = form.querySelector('button[type="submit"]');
      submit.disabled = true;
      message.textContent = 'Signing in…';
      try {
        const response = await fetch('/api/doctor/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ email: form.elements.email.value, password: form.elements.password.value })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Unable to sign in.');
        doctorSignedIn = true;
        doctorProfile = result.doctor;
        showDashboard();
      } catch (error) {
        message.textContent = error.message || 'Unable to sign in.';
        submit.disabled = false;
      }
    });
  }

  function showRegistration() {
    const page = root.querySelector('main');
    if (!page) return;
    page.outerHTML = `
      <main class="hp-page">
        <div class="hp-breadcrumb">Clinician Portal / Doctor registration</div>
        <h1>Doctor registration</h1>
        <p>Create a doctor account for the portal.</p>
        <form class="hp-panel hp-form doctor-login-card">
          <label>Full name</label><input name="fullName" required minlength="2" maxlength="100" autocomplete="name">
          <label>Email address</label><input name="email" type="email" required autocomplete="email">
          <label>Mobile number</label><input name="mobile" type="tel" required autocomplete="tel">
          <label>Department</label><input name="department" required maxlength="100">
          <label>License number</label><input name="licenseNumber" required maxlength="30" autocomplete="off">
          <label>Password</label><input name="password" type="password" required minlength="8" maxlength="128" autocomplete="new-password">
          <p class="doctor-login-message" role="status" aria-live="polite"></p>
          <button class="hp-button" type="submit">Create doctor account</button>
          <p style="text-align:center;font-size:13px;margin-top:14px">
            <button type="button" class="hp-link" id="doctor-login-toggle" style="border:0;background:none;color:#00549f;font-weight:bold;cursor:pointer">Back to login</button>
          </p>
        </form>
      </main>`;
    root.querySelector('#doctor-login-toggle').addEventListener('click', showLogin);
    const form = root.querySelector('.doctor-login-card');
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const message = form.querySelector('.doctor-login-message');
      const submit = form.querySelector('button[type="submit"]');
      submit.disabled = true;
      try {
        const body = Object.fromEntries(new FormData(form).entries());
        const response = await fetch('/api/doctor/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(body)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Unable to register.');
        doctorSignedIn = true;
        doctorProfile = result.doctor;
        showDashboard();
      } catch (error) {
        message.textContent = error.message || 'Unable to register.';
        submit.disabled = false;
      }
    });
  }

  function showDashboard() {
    renderPage('doctor');
    const page = root.querySelector('.hp-page');
    page.querySelector('.hp-breadcrumb').textContent = 'Clinician Portal / Dashboard';
    page.querySelector('h1').textContent = 'Doctor dashboard';
    if (doctorProfile) {
      const name = page.querySelector('p');
      if (name) name.textContent = `${doctorProfile.fullName} · ${doctorProfile.department} · License ${doctorProfile.licenseNumber}`;
    }
    page.insertAdjacentHTML('afterbegin', `
      <div class="doctor-dashboard-actions">
        <button class="hp-outline" type="button" id="doctor-demo-logout">Sign out</button>
      </div>`);
    page.querySelector('#doctor-demo-logout').addEventListener('click', async () => {
      await fetch('/api/doctor/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
      doctorSignedIn = false;
      doctorProfile = null;
      showLogin();
    });
  }

  window.HSP.go = page => {
    if (page === 'doctor' || page === 'doctor-login') {
      if (doctorSignedIn) showDashboard();
      else showLogin();
      window.scrollTo(0, 0);
      return;
    }

    renderPage(page);
  };
})();
