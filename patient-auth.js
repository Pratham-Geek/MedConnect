(() => {
  const root = document.querySelector('#app');

  function bindPatientAuth() {
    const form = root.querySelector('.hp-form');
    if (!form || form.dataset.patientAuthBound) return;

    const isLogin = document.querySelector('.hp-breadcrumb')?.textContent.includes('Login');
    const activeRole = document.querySelector('.hp-role button.active')?.textContent.trim();
    const inputs = form.querySelectorAll('input');
    const submitButton = form.querySelector('.hp-button');
    inputs[0].setAttribute('autocomplete', isLogin ? 'username' : activeRole === 'Patient' ? 'name' : 'off');
    inputs[inputs.length - 1].setAttribute('autocomplete', isLogin ? 'current-password' : 'new-password');
    inputs[inputs.length - 1].setAttribute('minlength', isLogin ? '1' : '8');
    inputs[inputs.length - 1].setAttribute('maxlength', '128');
    if (!isLogin) {
      inputs[1].setAttribute('type', 'tel');
      inputs[1].setAttribute('inputmode', 'tel');
      inputs[1].setAttribute('autocomplete', 'tel');
    }
    form.dataset.patientAuthBound = 'true';

    const message = document.createElement('p');
    message.className = 'hp-auth-message';
    message.setAttribute('role', 'status');
    message.setAttribute('aria-live', 'polite');
    form.append(message);

    window.HSP.submit = async event => {
      event.preventDefault();

      if (!isLogin && activeRole !== 'Patient') {
        message.textContent = 'Clinician accounts must be created by hospital administration.';
        message.style.color = '#b42318';
        return;
      }

      const password = inputs[inputs.length - 1].value;
      const body = isLogin
        ? { identifier: inputs[0].value, password }
        : { fullName: inputs[0].value, mobile: inputs[1].value, password };

      submitButton.disabled = true;
      message.style.color = '#156e68';
      message.textContent = isLogin ? 'Signing in…' : 'Creating your patient account…';

      try {
        const response = await fetch(isLogin ? '/api/auth/login' : '/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(body)
        });
        if (!response.headers.get('content-type')?.includes('application/json')) {
          throw new Error('The API is unavailable. Start the app with npm start and open http://localhost:3000.');
        }
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Unable to complete your request.');
        }

        if (!isLogin) {
          message.textContent = `Account created. Your CareConnect ID is ${result.patient.hospitalId}. Please save it.`;
          window.setTimeout(() => window.HSP.go('appointments'), 2500);
        } else {
          message.textContent = 'Signed in successfully.';
          window.setTimeout(() => window.HSP.go('appointments'), 700);
        }
      } catch (error) {
        message.textContent = error instanceof TypeError
          ? 'Unable to reach the API. Start the app with npm start and open http://localhost:3000.'
          : error instanceof Error ? error.message : 'Unable to reach the server. Please try again.';
        message.style.color = '#b42318';
        submitButton.disabled = false;
      }
    };
  }

  new MutationObserver(bindPatientAuth).observe(root, { childList: true, subtree: true });
  bindPatientAuth();
})();
