(() => {
  const root = document.querySelector('#app');
  const renderPage = window.HSP.go;
  const demoEmail = 'doctor@demo.careconnect';
  const demoPassword = 'DemoDoctor123!';
  let demoSignedIn = false;

  function showLogin() {
    const page = root.querySelector('main');
    if (!page) return;

    page.outerHTML = `
      <main class="hp-page">
        <div class="hp-breadcrumb">Clinician Portal / Demo login</div>
        <h1>Doctor portal login</h1>
        <p>Sign in to view the sample clinician dashboard.</p>
        <div class="doctor-demo-note" role="note">
          Demo only: this screen uses sample data and does not provide real authentication or protect patient records.
        </div>
        <form class="hp-panel hp-form doctor-login-card">
          <label for="doctor-demo-email">Email address</label>
          <input id="doctor-demo-email" name="email" type="email" autocomplete="username" required value="${demoEmail}">
          <label for="doctor-demo-password">Password</label>
          <input id="doctor-demo-password" name="password" type="password" autocomplete="current-password" required value="${demoPassword}">
          <div class="doctor-demo-credentials">
            Demo email: <b>${demoEmail}</b><br>
            Demo password: <b>${demoPassword}</b>
          </div>
          <p class="doctor-login-message" role="status" aria-live="polite"></p>
          <button class="hp-button" type="submit">Sign in to demo portal</button>
        </form>
      </main>`;

    root.querySelector('.doctor-login-card').addEventListener('submit', event => {
      event.preventDefault();
      const form = event.currentTarget;
      const message = form.querySelector('.doctor-login-message');
      if (form.elements.email.value !== demoEmail || form.elements.password.value !== demoPassword) {
        message.textContent = 'Use the demo email and password shown above.';
        return;
      }

      demoSignedIn = true;
      window.HSP.go('doctor');
    });
  }

  function showDashboard() {
    renderPage('doctor');
    const page = root.querySelector('.hp-page');
    page.querySelector('.hp-breadcrumb').textContent = 'Clinician Portal / Demo dashboard';
    page.querySelector('h1').textContent = 'Doctor demo dashboard';
    page.insertAdjacentHTML('afterbegin', `
      <div class="doctor-demo-note" role="note">
        Demo only: appointments below are sample data. This portal is not connected to real doctor accounts or patient records.
      </div>
      <div class="doctor-dashboard-actions">
        <button class="hp-outline" type="button" id="doctor-demo-logout">Exit demo</button>
      </div>`);
    page.querySelector('#doctor-demo-logout').addEventListener('click', () => {
      demoSignedIn = false;
      showLogin();
    });
  }

  window.HSP.go = page => {
    if (page === 'doctor' || page === 'doctor-login') {
      if (demoSignedIn) showDashboard();
      else showLogin();
      window.scrollTo(0, 0);
      return;
    }

    renderPage(page);
  };
})();
