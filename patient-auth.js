(() => {
  const root = document.querySelector('#app');

  function updateRegistrationLabels() {
    const headerButton = root.querySelector('.hp-head-actions .hp-button');
    if (headerButton?.textContent.trim() === 'New patient registration') {
      headerButton.textContent = 'New patient / doctor registration';
    }

    const doctorRoleButton = [...root.querySelectorAll('.hp-role button')]
      .find(button => button.textContent.trim() === 'Clinician');
    if (doctorRoleButton) doctorRoleButton.textContent = 'Doctor';

    const registrationOption = [...root.querySelectorAll('.hp-option')]
      .find(option => option.querySelector('strong')?.textContent.trim() === 'New patient registration');
    if (registrationOption) {
      registrationOption.querySelector('strong').textContent = 'Patient / doctor registration';
      registrationOption.querySelector('span').textContent = 'Choose patient or doctor registration to get started.';
    }
  }

  function bindPatientAuth() {
    updateRegistrationLabels();

    const form = root.querySelector('.hp-form');
    if (!form || form.classList.contains('doctor-login-card') || form.dataset.patientAuthBound) return;

    const isLogin = document.querySelector('.hp-breadcrumb')?.textContent.includes('Login');
    const activeRole = document.querySelector('.hp-role button.active')?.textContent.trim();
    const isDoctorRegistration = !isLogin && activeRole !== 'Patient';
    if (isDoctorRegistration) {
      const pageHeading = root.querySelector('.hp-page h1');
      if (pageHeading) pageHeading.textContent = 'New doctor registration';
      const pageDescription = root.querySelector('.hp-page > p');
      if (pageDescription) {
        pageDescription.textContent = 'Submit your professional details for verification before clinician access is enabled.';
      }

      const departmentLabel = [...form.querySelectorAll('label')]
        .find(label => label.textContent.trim() === 'Department');
      if (departmentLabel) {
        departmentLabel.insertAdjacentHTML('beforebegin', `
          <label for="doctor-email">Professional email</label>
          <input id="doctor-email" name="doctorEmail" type="email" required autocomplete="off" placeholder="name@hospital.org">
          <label for="doctor-registration-number">Medical registration number</label>
          <input id="doctor-registration-number" name="registrationNumber" required autocomplete="off" placeholder="Enter your registration number">
          <label for="doctor-institution">Hospital or clinic</label>
          <input id="doctor-institution" name="institution" required autocomplete="organization" placeholder="Enter your hospital or clinic">
        `);
        const departmentSelect = departmentLabel.nextElementSibling;
        if (departmentSelect instanceof HTMLSelectElement) {
          departmentSelect.required = true;
          departmentSelect.name = 'department';
          departmentSelect.innerHTML = `
            <option value="">Select a department</option>
            <option>Cardiology</option>
            <option>Dermatology</option>
            <option>Pediatrics</option>
            <option>Orthopedics</option>
            <option>Obstetrics &amp; Gynecology</option>
            <option>General Medicine</option>
          `;
        }
      }

      const submitButton = form.querySelector('.hp-button');
      if (submitButton) {
        submitButton.insertAdjacentHTML('beforebegin', `
          <p class="hp-approval-note">
            Doctor accounts require manual verification. You can sign in after your application is approved.
          </p>
        `);
        submitButton.textContent = 'Submit for approval';
      }
    }

    const inputs = form.querySelectorAll('input');
    const submitButton = form.querySelector('.hp-button');
    inputs[0].setAttribute('autocomplete', isLogin ? 'username' : isDoctorRegistration ? 'off' : 'name');
    if (!isLogin) {
      inputs[1].setAttribute('type', 'tel');
      inputs[1].setAttribute('inputmode', 'tel');
      inputs[1].setAttribute('autocomplete', 'tel');
    }
    const passwordInput = form.querySelector('input[type="password"]');
    if (passwordInput) {
      passwordInput.setAttribute('autocomplete', isLogin ? 'current-password' : 'new-password');
      passwordInput.setAttribute('minlength', isLogin ? '1' : '8');
      passwordInput.setAttribute('maxlength', '128');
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
        const body = {
          fullName: inputs[0].value,
          mobile: inputs[1].value,
          email: form.querySelector('#doctor-email').value,
          medicalRegistrationNumber: form.querySelector('#doctor-registration-number').value,
          institution: form.querySelector('#doctor-institution').value,
          department: form.querySelector('select[name="department"]').value,
          password: passwordInput.value
        };

        submitButton.disabled = true;
        message.style.color = '#156e68';
        message.textContent = 'Submitting your doctor registration…';

        try {
          const response = await fetch('/api/doctor/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(body)
          });
          if (!response.headers.get('content-type')?.includes('application/json')) {
            throw new Error('The registration service is unavailable. Please try again later.');
          }
          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.error || 'Unable to submit your registration.');
          }

          passwordInput.value = '';
          message.textContent = result.message;
        } catch (error) {
          message.textContent = error instanceof TypeError
            ? 'Unable to reach the registration service. Please try again later.'
            : error instanceof Error ? error.message : 'Unable to submit your registration.';
          message.style.color = '#b42318';
          submitButton.disabled = false;
        }
        return;
      }

      const password = passwordInput.value;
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

