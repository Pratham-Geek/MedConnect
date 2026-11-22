(() => {
  const root = document.querySelector('#app');
  if (!window.HSP?.go) return;

  const renderPage = window.HSP.go;

  function showDashboard(doctor) {
    renderPage('doctor');
    const page = root.querySelector('.hp-page');
    if (!page) return;

    page.innerHTML = `
      <div class="hp-breadcrumb">Clinician Portal / Dashboard</div>
      <div class="doctor-dashboard-actions">
        <button class="hp-outline" type="button" id="doctor-signout">Sign out</button>
      </div>
      <h1>Doctor dashboard</h1>
      <p class="doctor-welcome"></p>
      <div class="hp-dashboard">
        <section class="hp-panel">
          <h2>Account status</h2>
          <p class="doctor-account-details"></p>
          <span class="hp-state confirmed">Approved</span>
        </section>
        <aside class="hp-panel">
          <h2>Appointments</h2>
          <p>Appointment management is not available yet. No patient records are shown in this portal.</p>
        </aside>
      </div>
      <p class="doctor-dashboard-message" role="status" aria-live="polite"></p>`;

    page.querySelector('.doctor-welcome').textContent = `Welcome, ${doctor.fullName}.`;
    page.querySelector('.doctor-account-details').textContent =
      `${doctor.department} · ${doctor.institution} · Registration ${doctor.medicalRegistrationNumber}`;
    page.querySelector('#doctor-signout').addEventListener('click', async event => {
      const button = event.currentTarget;
      const message = page.querySelector('.doctor-dashboard-message');
      button.disabled = true;

      try {
        const response = await fetch('/api/doctor/logout', {
          method: 'POST',
          credentials: 'same-origin'
        });
        if (!response.ok) {
          throw new Error('Unable to sign out. Please try again.');
        }
        showLogin();
      } catch (error) {
        message.textContent = error instanceof Error ? error.message : 'Unable to sign out.';
        button.disabled = false;
      }
    });
  }

  async function showLogin() {
    const page = root.querySelector('main');
    if (!page) return;

    page.outerHTML = `
      <main class="hp-page">
        <div class="hp-breadcrumb">Clinician Portal / Login</div>
        <h1>Doctor portal login</h1>
        <p>Sign in after your registration has been approved.</p>
        <form class="hp-panel hp-form doctor-login-card">
          <label for="doctor-email">Email address</label>
          <input id="doctor-email" name="email" type="email" autocomplete="username" required placeholder="Enter your professional email">
          <label for="doctor-password">Password</label>
          <input id="doctor-password" name="password" type="password" autocomplete="current-password" required minlength="8" maxlength="128" placeholder="Enter password">
          <p class="doctor-login-message" role="status" aria-live="polite"></p>
          <button class="hp-button" type="submit">Sign in to clinician portal</button>
          <p style="text-align:center;font-size:13px;margin:14px 0 0">
            <button type="button" id="doctor-back-patient" style="border:0;background:none;color:#00549f;font-weight:bold;cursor:pointer">Back to patient portal</button>
          </p>
        </form>
      </main>`;

    const form = root.querySelector('.doctor-login-card');
    const message = form.querySelector('.doctor-login-message');
    const submitButton = form.querySelector('.hp-button');
    root.querySelector('#doctor-back-patient').addEventListener('click', () => window.HSP.go('home'));

    form.addEventListener('submit', async event => {
      event.preventDefault();
      submitButton.disabled = true;
      message.textContent = 'Signing in…';

      try {
        const response = await fetch('/api/doctor/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            email: form.elements.email.value,
            password: form.elements.password.value
          })
        });
        if (!response.headers.get('content-type')?.includes('application/json')) {
          throw new Error('The clinician sign-in service is unavailable. Please try again later.');
        }
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Unable to sign in.');
        }

        form.elements.password.value = '';
        showDashboard(result.doctor);
      } catch (error) {
        message.textContent = error instanceof TypeError
          ? 'Unable to reach the clinician sign-in service. Please try again later.'
          : error instanceof Error ? error.message : 'Unable to sign in.';
        submitButton.disabled = false;
      }
    });

    try {
      const response = await fetch('/api/doctor/me', { credentials: 'same-origin' });
      if (response.ok) {
        const result = await response.json();
        showDashboard(result.doctor);
      } else if (response.status !== 401) {
        const result = await response.json();
        message.textContent = result.error || 'Unable to check your sign-in status.';
      }
    } catch (error) {
      message.textContent = error instanceof TypeError
        ? 'Unable to reach the clinician sign-in service. Please try again later.'
        : error instanceof Error ? error.message : 'Unable to check your sign-in status.';
    }
  }

  window.HSP.go = page => {
    if (page === 'doctor' || page === 'doctor-login') {
      void showLogin();
      window.scrollTo(0, 0);
      return;
    }
    renderPage(page);
  };
})();

