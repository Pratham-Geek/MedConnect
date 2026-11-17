(() => {
  const root = document.querySelector('#app');
  const renderPage = window.HSP.go;
  const clinicianEmail = 'doctor@careconnect.local';
  const clinicianPassword = 'DoctorPortal123!';
  let clinicianSignedIn = false;

  function showLogin() {
    const page = root.querySelector('main');
    if (!page) return;

    page.outerHTML = `
      <main class="hp-page">
        <div class="hp-breadcrumb">Clinician Portal / Login</div>
        <h1>Doctor portal login</h1>
        <p>Sign in to view the clinician dashboard.</p>
        <form class="hp-panel hp-form doctor-login-card">
          <label for="doctor-demo-email">Email address</label>
          <input id="doctor-demo-email" name="email" type="email" autocomplete="username" required placeholder="Enter doctor email">
          <label for="doctor-demo-password">Password</label>
          <input id="doctor-demo-password" name="password" type="password" autocomplete="current-password" required minlength="8" placeholder="Enter password">
          <p class="doctor-login-message" role="status" aria-live="polite"></p>
          <button class="hp-button" type="submit">Sign in to clinician portal</button>
          <p style="text-align:center;font-size:13px;margin:14px 0 0">
            <button type="button" id="doctor-back-patient" style="border:0;background:none;color:#00549f;font-weight:bold;cursor:pointer">Back to patient portal</button>
          </p>
        </form>
      </main>`;

    root.querySelector('#doctor-back-patient').addEventListener('click', () => window.HSP.go('home'));
    root.querySelector('.doctor-login-card').addEventListener('submit', event => {
      event.preventDefault();
      const form = event.currentTarget;
      const message = form.querySelector('.doctor-login-message');
      if (form.elements.email.value !== clinicianEmail || form.elements.password.value !== clinicianPassword) {
        message.textContent = 'Use the clinician email and password provided for this portal.';
        return;
      }
      clinicianSignedIn = true;
      window.HSP.go('doctor');
    });
  }

  function showDashboard() {
    renderPage('doctor');
    const page = root.querySelector('.hp-page');
    page.querySelector('.hp-breadcrumb').textContent = 'Clinician Portal / Dashboard';
    page.querySelector('h1').textContent = 'Doctor dashboard';
    page.insertAdjacentHTML('afterbegin', `
      <div class="doctor-dashboard-actions">
        <button class="hp-outline" type="button" id="doctor-demo-logout">Sign out</button>
      </div>`);
    page.querySelector('#doctor-demo-logout').addEventListener('click', () => {
      clinicianSignedIn = false;
      showLogin();
    });
  }

  window.HSP.go = page => {
    if (page === 'doctor' || page === 'doctor-login') {
      if (clinicianSignedIn) showDashboard();
      else showLogin();
      window.scrollTo(0, 0);
      return;
    }
    renderPage(page);
  };
})();
