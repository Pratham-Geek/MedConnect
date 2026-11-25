import React, { useEffect, useRef, useState } from 'react';

const doctors = [
  { id: 0, name: 'Dr. Ananya Sharma', dept: 'Cardiology', exp: '12 years experience', rating: '4.9', initials: 'AS' },
  { id: 1, name: 'Dr. Rohan Mehta', dept: 'Dermatology', exp: '9 years experience', rating: '4.8', initials: 'RM' },
  { id: 2, name: 'Dr. Meera Iyer', dept: 'Pediatrics', exp: '14 years experience', rating: '4.9', initials: 'MI' },
  { id: 3, name: 'Dr. Arjun Kapoor', dept: 'Orthopedics', exp: '11 years experience', rating: '4.7', initials: 'AK' },
  { id: 4, name: 'Dr. Nisha Verma', dept: 'Obstetrics & Gynecology', exp: '10 years experience', rating: '4.8', initials: 'NV' },
  { id: 5, name: 'Dr. Vikram Singh', dept: 'General Medicine', exp: '16 years experience', rating: '4.9', initials: 'VS' }
];

const departments = [
  { name: 'Cardiology', kicker: 'HEART & CIRCULATION', style: 'heart', icon: '+' },
  { name: 'Dermatology', kicker: 'SKIN HEALTH', style: 'skin', icon: '*' },
  { name: 'Pediatrics', kicker: 'CARE FOR CHILDREN', style: 'child', icon: '+' },
  { name: 'Orthopedics', kicker: 'BONES & JOINTS', style: 'bone', icon: '+' },
  { name: 'Obstetrics & Gynecology', kicker: "WOMEN'S HEALTH", style: 'women', icon: '*' },
  { name: 'General Medicine', kicker: 'EVERYDAY WELLNESS', style: 'general', icon: '+' }
];

const initialBookings = [
  { doc: 'Dr. Ananya Sharma', dept: 'Cardiology', date: '18 September 2026', time: '10:00 AM', status: 'confirmed' },
  { doc: 'Dr. Rohan Mehta', dept: 'Dermatology', date: '22 September 2026', time: '11:30 AM', status: 'pending' }
];

const slots = ['09:30 AM', '10:00 AM', '11:30 AM', '02:30 PM', '04:00 PM', '05:00 PM'];

function appointmentDateOptions() {
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const nextMonday = new Date(today);
  const daysUntilMonday = (8 - nextMonday.getDay()) % 7 || 7;
  nextMonday.setDate(today.getDate() + daysUntilMonday);

  const dateKey = date => [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');

  const shortDate = date => date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).replace(' ', ' ');
  const fullDate = date => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return [
    { key: dateKey(today), label: 'Today', shortDate: shortDate(today), fullDate: fullDate(today) },
    { key: dateKey(tomorrow), label: 'Tomorrow', shortDate: shortDate(tomorrow), fullDate: fullDate(tomorrow) },
    { key: dateKey(nextMonday), label: 'Monday', shortDate: shortDate(nextMonday), fullDate: fullDate(nextMonday) }
  ];
}

function dateFromKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

async function postJson(url, body, unavailableMessage) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(body)
  });

  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(unavailableMessage);
  }

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Unable to complete your request.');
  }
  return result;
}

function Header({ page, go }) {
  return (
    <>
      <div className="hp-top">
        <span>Public health services portal</span>
        <span>
          <button type="button">Skip to content</button> &nbsp; | &nbsp;
          <button type="button">हिन्दी</button> &nbsp; | &nbsp;
          <button type="button">Accessibility</button>
        </span>
      </div>
      <div className="hp-emergency">
        For medical emergencies, contact your local emergency services immediately. This portal is for non-emergency OPD appointments.
      </div>
      <header className="hp-head hp-head-brand">
        <div
          className="hp-brand"
          onClick={() => go('home')}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') go('home');
          }}
          role="button"
          tabIndex={0}
        >
          <div className="hp-brand-mark" aria-hidden="true">
            <span className="hp-pillar hp-pillar-left" />
            <span className="hp-pillar hp-pillar-right" />
            <span className="hp-heart" />
            <span className="hp-cross" />
            <span className="hp-leaf hp-leaf-left" />
            <span className="hp-leaf hp-leaf-right" />
          </div>
          <div className="hp-wordmark">
            <b>CareConnect</b>
            <span>Better Health • Brighter Tomorrows</span>
          </div>
        </div>
        <div className="hp-head-actions">
          <button type="button" onClick={() => go('login')}>Patient login</button>
          <button className="hp-button" type="button" onClick={() => go('register')}>New patient / doctor registration</button>
        </div>
      </header>
      <nav className="hp-nav" hidden aria-label="Main navigation">
        <button className={page === 'home' ? 'active' : ''} type="button" onClick={() => go('home')}>Home</button>
        <button className={page === 'departments' ? 'active' : ''} type="button" onClick={() => go('departments')}>Departments &amp; Doctors</button>
        <button type="button" onClick={() => go('appointments')}>My Appointments</button>
        <button type="button" onClick={() => go('login')}>Patient Portal</button>
        <button type="button" onClick={() => go('doctor')}>Clinician Portal</button>
      </nav>
    </>
  );
}

function HomePage({ go, department, allDepartments, setRole }) {
  return (
    <main className="hp-main cc-stream-home">
      <section className="cc-stream-hero">
        <div className="cc-stream-hero-copy">
          <span className="cc-stream-eyebrow">CARECONNECT <i /> OUTPATIENT CARE</span>
          <h1>Your next step<br /><span>starts here.</span></h1>
          <p>Find a department, explore care options, and request an OPD appointment. Start with what you need today.</p>
          <div className="cc-stream-actions">
            <button className="hp-button" type="button" onClick={allDepartments}>Explore departments <span aria-hidden="true">→</span></button>
            <button className="cc-stream-secondary" type="button" onClick={() => { setRole('Patient'); go('register'); }}>Create patient account</button>
          </div>
          <button className="cc-stream-signin" type="button" onClick={() => go('login')}>Already registered? <b>Sign in</b></button>
        </div>
        <div className="cc-stream-art" aria-hidden="true">
          <div className="cc-stream-art-glow" />
          <div className="cc-stream-art-ring" />
          <div className="cc-stream-art-card">
            <div className="cc-stream-art-top"><span className="cc-stream-cross">+</span><span>CARE THAT CONNECTS</span></div>
            <div className="cc-stream-art-title">A clearer way<br />to find care.</div>
            <div className="cc-stream-art-lines"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            <div className="cc-stream-art-foot"><span>01</span> Choose a specialty <b>→</b></div>
          </div>
          <div className="cc-stream-art-note"><span /> Your care journey, in one place</div>
        </div>
        <div className="cc-stream-scroll">SCROLL TO EXPLORE <span>↓</span></div>
      </section>
      <section className="cc-stream-shelf">
        <div className="cc-stream-heading">
          <div><span className="cc-stream-label">EXPLORE CARE</span><h2>Find the right specialty</h2></div>
          <button type="button" onClick={allDepartments}>All departments <span aria-hidden="true">→</span></button>
        </div>
        <div className="cc-stream-departments">
          {departments.map(item => (
            <button
              className={`cc-stream-specialty cc-specialty-${item.style}`}
              key={item.name}
              type="button"
              onClick={() => department(item.name)}
            >
              <span className="cc-specialty-art" aria-hidden="true"><i>{item.icon}</i></span>
              <span className="cc-specialty-kicker">{item.kicker}</span>
              <b>{item.name}</b>
              <span className="cc-specialty-link">Explore care <i>→</i></span>
            </button>
          ))}
        </div>
      </section>
      <section className="cc-stream-paths">
        <div className="cc-stream-heading"><div><span className="cc-stream-label">GET STARTED</span><h2>Choose your path</h2></div></div>
        <div className="cc-stream-path-grid">
          <article className="cc-stream-path">
            <span className="cc-path-icon">P</span>
            <div><h3>For patients</h3><p>Create an account to request and manage outpatient appointments.</p><button type="button" onClick={() => { setRole('Patient'); go('register'); }}>Patient registration <i>→</i></button></div>
          </article>
          <article className="cc-stream-path">
            <span className="cc-path-icon">D</span>
            <div><h3>For doctors</h3><p>Submit your professional details. Access follows manual verification.</p><button type="button" onClick={() => { setRole('Doctor'); go('register'); }}>Doctor application <i>→</i></button></div>
          </article>
          <article className="cc-stream-path">
            <span className="cc-path-icon">?</span>
            <div><h3>Already registered?</h3><p>Sign in to your patient account to continue.</p><button type="button" onClick={() => go('login')}>Go to patient login <i>→</i></button></div>
          </article>
        </div>
      </section>
      <section className="cc-stream-visit">
        <div><span className="cc-stream-label">BEFORE YOUR VISIT</span><h2>Come prepared.</h2><p>Bring your appointment reference and a valid photo ID. Please arrive 20 minutes before your scheduled OPD time.</p></div>
        <div className="cc-stream-help"><span className="cc-help-icon">i</span><div><b>Need assistance?</b><p>Contact the patient help desk during working hours.<br />Monday–Saturday · 8:30 AM–5:00 PM</p></div></div>
      </section>
    </main>
  );
}

function DepartmentPage({ query, filter, profile, book }) {
  const [search, setSearch] = useState(query);
  const list = doctors.filter(doctor => `${doctor.name}${doctor.dept}`.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => setSearch(query), [query]);

  function submitSearch(event) {
    event.preventDefault();
    filter(search);
  }

  return (
    <main className="hp-page">
      <div className="hp-breadcrumb">Home / Departments &amp; Doctors</div>
      <h1>Departments &amp; Doctors</h1>
      <p>Select a department to view clinicians and book an OPD appointment.</p>
      <div className="hp-booking-layout">
        <section>
          <form className="hp-searchbar" onSubmit={submitSearch}>
            <input
              aria-label="Search by doctor or department"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search by doctor or department"
            />
            <button className="hp-button" type="submit">Search</button>
          </form>
          <div className="hp-list">
            {list.length ? list.map(doctor => (
              <article className="hp-doctor" key={doctor.id}>
                <span className="hp-initials">{doctor.initials}</span>
                <div>
                  <h3>{doctor.name}</h3>
                  <p>{doctor.dept} · {doctor.exp} · ★ {doctor.rating}</p>
                  <span className="hp-available">OPD slots available</span>
                </div>
                <div className="hp-actions">
                  <button className="hp-outline" type="button" onClick={() => profile(doctor.id)}>View profile</button>{' '}
                  <button className="hp-button" type="button" onClick={() => book(doctor.id)}>Book appointment</button>
                </div>
              </article>
            )) : <div className="hp-panel">No doctor found for this search.</div>}
          </div>
        </section>
      </div>
    </main>
  );
}

function AppointmentsPage({ bookings, cancel, allDepartments }) {
  return (
    <main className="hp-page">
      <div className="hp-breadcrumb">Home / Patient Portal / Appointments</div>
      <h1>My appointments</h1>
      <p>View the status and details of your scheduled outpatient visits.</p>
      <div className="hp-dashboard">
        <section className="hp-panel">
          <h2>Upcoming appointments</h2>
          {bookings.map((booking, index) => (
            <div className="hp-appointment" key={`${booking.doc}-${booking.date}-${index}`}>
              <div><b>{booking.doc}</b><small>{booking.dept} · {booking.date} at {booking.time}</small></div>
              <div>
                <span className={`hp-state ${booking.status}`}>{booking.status === 'confirmed' ? 'Confirmed' : 'Pending'}</span>
                <button
                  className="hp-link"
                  type="button"
                  onClick={() => cancel(index)}
                  style={{ display: 'block', border: 0, background: 'none', color: '#00549f', fontSize: 12, marginTop: 8, cursor: 'pointer' }}
                >
                  Cancel appointment
                </button>
              </div>
            </div>
          ))}
        </section>
        <aside>
          <div className="hp-panel">
            <h2>Appointment guidance</h2>
            <p style={{ fontSize: 14, color: '#607782', lineHeight: 1.6 }}>Please carry your appointment reference and photo ID. Arrive 20 minutes ahead of your allocated OPD time.</p>
            <button className="hp-button" type="button" onClick={allDepartments}>Book a new appointment</button>
          </div>
        </aside>
      </div>
    </main>
  );
}

function PatientAuthPage({ page, role, setRole, go }) {
  const isLogin = page === 'login';
  const isDoctorRegistration = !isLogin && role === 'Doctor';
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const password = String(values.get('password') || '');
    setSubmitting(true);
    setIsError(false);
    setMessage(isLogin ? 'Signing in…' : isDoctorRegistration ? 'Submitting your doctor registration…' : 'Creating your patient account…');

    try {
      if (isDoctorRegistration) {
        const result = await postJson('/api/doctor/register', {
          fullName: String(values.get('fullName') || ''),
          mobile: String(values.get('mobile') || ''),
          email: String(values.get('email') || ''),
          medicalRegistrationNumber: String(values.get('medicalRegistrationNumber') || ''),
          institution: String(values.get('institution') || ''),
          department: String(values.get('department') || ''),
          password
        }, 'The registration service is unavailable. Please try again later.');
        setMessage(result.message);
        return;
      }

      const result = await postJson(isLogin ? '/api/auth/login' : '/api/auth/register', isLogin
        ? { identifier: String(values.get('identifier') || ''), password }
        : { fullName: String(values.get('fullName') || ''), mobile: String(values.get('mobile') || ''), password },
      'The API is unavailable. Start the app with npm start and open http://localhost:3000.');

      if (isLogin) {
        setMessage('Signed in successfully.');
        window.setTimeout(() => go('appointments'), 700);
      } else {
        setMessage(`Account created. Your CareConnect ID is ${result.patient.hospitalId}. Please save it.`);
        window.setTimeout(() => go('appointments'), 2500);
      }
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof TypeError
        ? 'Unable to reach the API. Start the app with npm start and open http://localhost:3000.'
        : error instanceof Error ? error.message : 'Unable to reach the server. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <main className="hp-page">
      <div className="hp-breadcrumb">Home / Patient Portal / {isLogin ? 'Login' : 'Registration'}</div>
      <h1>{isLogin ? 'Patient portal login' : isDoctorRegistration ? 'New doctor registration' : 'New patient registration'}</h1>
      <p>{isLogin
        ? 'Sign in to manage appointments and patient service requests.'
        : isDoctorRegistration
          ? 'Submit your professional details for verification before clinician access is enabled.'
          : 'Create an account to request outpatient appointments online.'}</p>
      {!isLogin && (
        <div className="hp-role">
          <button className={role === 'Patient' ? 'active' : ''} type="button" onClick={() => setRole('Patient')}>Patient</button>
          <button className={role === 'Doctor' ? 'active' : ''} type="button" onClick={() => setRole('Doctor')}>Doctor</button>
        </div>
      )}
      <form className="hp-panel hp-form" key={`${page}-${role}`} onSubmit={submit}>
        {!isLogin && <>
          <label htmlFor="patient-name">Full name</label>
          <input id="patient-name" name="fullName" required autoComplete={isDoctorRegistration ? 'off' : 'name'} placeholder="Enter your name as per identity document" />
        </>}
        <label htmlFor="patient-identifier">{isLogin ? 'Hospital ID / registered mobile' : 'Mobile number'}</label>
        <input
          id="patient-identifier"
          name={isLogin ? 'identifier' : 'mobile'}
          type={isLogin ? 'text' : 'tel'}
          inputMode={isLogin ? undefined : 'tel'}
          autoComplete={isLogin ? 'username' : 'tel'}
          required
          placeholder="Enter registered mobile number"
        />
        {isDoctorRegistration && <>
          <label htmlFor="doctor-email">Professional email</label>
          <input id="doctor-email" name="email" type="email" required autoComplete="off" placeholder="name@hospital.org" />
          <label htmlFor="doctor-registration-number">Medical registration number</label>
          <input id="doctor-registration-number" name="medicalRegistrationNumber" required autoComplete="off" placeholder="Enter your registration number" />
          <label htmlFor="doctor-institution">Hospital or clinic</label>
          <input id="doctor-institution" name="institution" required autoComplete="organization" placeholder="Enter your hospital or clinic" />
          <label htmlFor="doctor-department">Department</label>
          <select id="doctor-department" name="department" required defaultValue="">
            <option value="">Select a department</option>
            {departments.map(item => <option key={item.name}>{item.name}</option>)}
          </select>
        </>}
        <label htmlFor="patient-password">Password</label>
        <input
          id="patient-password"
          name="password"
          type="password"
          required
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          minLength={isLogin ? 1 : 8}
          maxLength={128}
          placeholder="Enter password"
        />
        {isDoctorRegistration && (
          <p className="hp-approval-note">
            Doctor accounts require manual verification. You can sign in after your application is approved.
          </p>
        )}
        <button className="hp-button" type="submit" disabled={submitting}>
          {isLogin ? 'Sign in to patient portal' : isDoctorRegistration ? 'Submit for approval' : 'Create Patient account'}
        </button>
        {isLogin && <p style={{ fontSize: 13, textAlign: 'center' }}>New patient? <button type="button" onClick={() => go('register')} style={{ border: 0, background: 'none', color: '#00549f', fontWeight: 'bold', cursor: 'pointer' }}>Register here</button></p>}
        {message && <p className="hp-auth-message" role="status" aria-live="polite" style={{ color: isError ? '#b42318' : '#156e68' }}>{message}</p>}
      </form>
    </main>
  );
}

function DoctorPortal({ doctor, message, setDoctor, setMessage, go }) {
  const [submitting, setSubmitting] = useState(false);

  async function signIn(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setSubmitting(true);
    setMessage('Signing in…');

    try {
      const result = await postJson('/api/doctor/login', {
        email: String(values.get('email') || ''),
        password: String(values.get('password') || '')
      }, 'The clinician sign-in service is unavailable. Please try again later.');
      form.elements.password.value = '';
      setDoctor(result.doctor);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof TypeError
        ? 'Unable to reach the clinician sign-in service. Please try again later.'
        : error instanceof Error ? error.message : 'Unable to sign in.');
      setSubmitting(false);
    }
  }

  async function signOut(event) {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const response = await fetch('/api/doctor/logout', { method: 'POST', credentials: 'same-origin' });
      if (!response.ok) throw new Error('Unable to sign out. Please try again.');
      setDoctor(null);
      setMessage('');
      setSubmitting(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to sign out.');
      button.disabled = false;
    }
  }

  if (doctor) {
    return (
      <main className="hp-page">
        <div className="hp-breadcrumb">Clinician Portal / Dashboard</div>
        <div className="doctor-dashboard-actions"><button className="hp-outline" type="button" onClick={signOut}>Sign out</button></div>
        <h1>Doctor dashboard</h1>
        <p>Welcome, {doctor.fullName}.</p>
        <div className="hp-dashboard">
          <section className="hp-panel">
            <h2>Account status</h2>
            <p>{doctor.department} · {doctor.institution} · Registration {doctor.medicalRegistrationNumber}</p>
            <span className="hp-state confirmed">Approved</span>
          </section>
          <aside className="hp-panel">
            <h2>Appointments</h2>
            <p>Appointment management is not available yet. No patient records are shown in this portal.</p>
          </aside>
        </div>
        <p className="doctor-dashboard-message" role="status" aria-live="polite">{message}</p>
      </main>
    );
  }

  return (
    <main className="hp-page">
      <div className="hp-breadcrumb">Clinician Portal / Login</div>
      <h1>Doctor portal login</h1>
      <p>Sign in after your registration has been approved.</p>
      <form className="hp-panel hp-form doctor-login-card" onSubmit={signIn}>
        <label htmlFor="doctor-login-email">Email address</label>
        <input id="doctor-login-email" name="email" type="email" autoComplete="username" required placeholder="Enter your professional email" />
        <label htmlFor="doctor-login-password">Password</label>
        <input id="doctor-login-password" name="password" type="password" autoComplete="current-password" required minLength={8} maxLength={128} placeholder="Enter password" />
        <p className="doctor-login-message" role="status" aria-live="polite">{message}</p>
        <button className="hp-button" type="submit" disabled={submitting}>Sign in to clinician portal</button>
        <p style={{ textAlign: 'center', fontSize: 13, margin: '14px 0 0' }}>
          <button type="button" onClick={() => go('home')} style={{ border: 0, background: 'none', color: '#00549f', fontWeight: 'bold', cursor: 'pointer' }}>Back to patient portal</button>
        </p>
      </form>
    </main>
  );
}

function ProfileModal({ doctor, close, book }) {
  return (
    <div className="hp-modal-bg" onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <section className="hp-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title">
        <button className="hp-modal-close" type="button" onClick={close} aria-label="Close">×</button>
        <h2 id="profile-title">{doctor.name}</h2>
        <p>{doctor.dept} · {doctor.exp} · ★ {doctor.rating} patient rating</p>
        <h3>Professional information</h3>
        <p>MBBS, MD · Registered medical practitioner<br />Specialty outpatient care, consultation and follow-up services.</p>
        <h3>OPD service information</h3>
        <p>New and follow-up patient appointments are available through the online booking system, subject to slot availability.</p>
        <button className="hp-button" type="button" onClick={() => book(doctor.id)}>Book OPD appointment</button>
      </section>
    </div>
  );
}

function BookingModal({ doctor, selectedSlot, setSlot, selectedDate, setDate, close, confirm }) {
  const dateOptions = appointmentDateOptions();
  const activeDate = dateOptions.find(option => option.key === selectedDate) || dateOptions[0];
  const selectedDateValue = dateFromKey(selectedDate);
  const activeDateDisplay = dateOptions.some(option => option.key === selectedDate)
    ? activeDate.fullDate
    : selectedDateValue.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const todayKey = dateOptions[0].key;
  const maximumDate = new Date();
  maximumDate.setFullYear(maximumDate.getFullYear() + 1);
  const maximumDateKey = [
    maximumDate.getFullYear(),
    String(maximumDate.getMonth() + 1).padStart(2, '0'),
    String(maximumDate.getDate()).padStart(2, '0')
  ].join('-');

  return (
    <div className="hp-modal-bg" onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <section className="hp-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <button className="hp-modal-close" type="button" onClick={close} aria-label="Close">×</button>
        <h2 id="booking-title">Book OPD appointment</h2>
        <p><b>{doctor.name}</b> · {doctor.dept}</p>
        <h3>Select appointment date</h3>
        <div className="hp-slot-grid">
          {dateOptions.map(option => (
            <button
              className={`hp-slot ${selectedDate === option.key ? 'active' : ''}`}
              type="button"
              key={option.key}
              onClick={() => setDate(option.key)}
            >
              {option.label}<br /><b>{option.shortDate}</b>
            </button>
          ))}
        </div>
        <label className="hp-date-picker" htmlFor="appointment-date">
          <span>Or choose another date</span>
          <input
            id="appointment-date"
            type="date"
            min={todayKey}
            max={maximumDateKey}
            value={selectedDate}
            onChange={event => {
              if (event.target.value) setDate(event.target.value);
            }}
          />
        </label>
        <h3>Available OPD slots</h3>
        <div className="hp-slot-grid">
          {slots.map(slot => <button className={`hp-slot ${selectedSlot === slot ? 'active' : ''}`} key={slot} type="button" onClick={() => setSlot(slot)}>{slot}</button>)}
        </div>
        <div className="hp-summary"><b>Appointment request summary</b><br />{doctor.name} · {doctor.dept}<br />{activeDateDisplay} · {selectedSlot}</div>
        <button className="hp-button" type="button" style={{ width: '100%' }} onClick={confirm}>Confirm appointment request</button>
      </section>
    </div>
  );
}

function Footer() {
  return <footer className="hp-footer"><span>© 2026 CareConnect · Better Health • Brighter Tomorrows</span><span>Privacy policy · Terms of use · Accessibility statement</span></footer>;
}

export default function App() {
  const [page, setPage] = useState('home');
  const [role, setRole] = useState('Patient');
  const [query, setQuery] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('10:00 AM');
  const [selectedDate, setSelectedDate] = useState(() => appointmentDateOptions()[0].key);
  const [modal, setModal] = useState(null);
  const [bookings, setBookings] = useState(initialBookings);
  const [doctor, setDoctor] = useState(null);
  const [doctorMessage, setDoctorMessage] = useState('');
  const routeHistory = useRef(['home']);

  function go(nextPage) {
    const target = nextPage === 'doctor-login' ? 'doctor' : nextPage;
    if (page !== target) routeHistory.current.push(target);
    if (target !== 'doctor') setDoctor(null);
    setPage(target);
    setModal(null);
    window.scrollTo(0, 0);
  }

  function back() {
    if (routeHistory.current.length > 1) routeHistory.current.pop();
    setPage(routeHistory.current[routeHistory.current.length - 1]);
    setModal(null);
    window.scrollTo(0, 0);
  }

  function allDepartments() {
    setQuery('');
    go('departments');
  }

  function chooseDepartment(name) {
    setQuery(name);
    go('departments');
  }

  function openBooking(id) {
    setSelectedDate(appointmentDateOptions()[0].key);
    setModal({ type: 'book', id });
  }

  function confirmBooking() {
    const selectedDoctor = doctors.find(item => item.id === modal?.id);
    if (!selectedDoctor) return;
    const bookingDate = dateFromKey(selectedDate).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    setBookings(current => [{
      doc: selectedDoctor.name,
      dept: selectedDoctor.dept,
      date: bookingDate,
      time: selectedSlot,
      status: 'confirmed'
    }, ...current]);
    go('appointments');
  }

  useEffect(() => {
    if (page !== 'doctor') return undefined;
    let active = true;

    setDoctor(null);
    setDoctorMessage('');
    fetch('/api/doctor/me', { credentials: 'same-origin' })
      .then(async response => {
        if (response.ok) {
          const result = await response.json();
          if (active) setDoctor(result.doctor);
          return;
        }
        if (response.status !== 401) {
          const result = await response.json();
          if (active) setDoctorMessage(result.error || 'Unable to check your sign-in status.');
        }
      })
      .catch(error => {
        if (!active) return;
        setDoctorMessage(error instanceof TypeError
          ? 'Unable to reach the clinician sign-in service. Please try again later.'
          : error instanceof Error ? error.message : 'Unable to check your sign-in status.');
      });

    return () => { active = false; };
  }, [page]);

  const selectedDoctor = modal ? doctors.find(item => item.id === modal.id) : null;
  let content;

  if (page === 'home' || page === 'services') {
    content = <HomePage go={go} department={chooseDepartment} allDepartments={allDepartments} setRole={setRole} />;
  } else if (page === 'departments') {
    content = <DepartmentPage query={query} filter={setQuery} profile={id => setModal({ type: 'profile', id })} book={openBooking} />;
  } else if (page === 'appointments') {
    content = <AppointmentsPage bookings={bookings} cancel={index => setBookings(current => current.map((booking, i) => i === index ? { ...booking, status: 'pending' } : booking))} allDepartments={allDepartments} />;
  } else if (page === 'register' || page === 'login') {
    content = <PatientAuthPage key={`${page}-${role}`} page={page} role={role} setRole={setRole} go={go} />;
  } else if (page === 'doctor') {
    content = <DoctorPortal doctor={doctor} message={doctorMessage} setDoctor={setDoctor} setMessage={setDoctorMessage} go={go} />;
  } else {
    content = <HomePage go={go} department={chooseDepartment} allDepartments={allDepartments} setRole={setRole} />;
  }

  return (
    <div className="hp">
      <Header page={page} go={go} />
      {page !== 'home' && page !== 'services' && (
        <div className="cc-back-row"><button className="cc-back-button" type="button" onClick={back}><span aria-hidden="true">←</span> Back</button></div>
      )}
      {content}
      <Footer />
      {modal?.type === 'profile' && selectedDoctor && <ProfileModal doctor={selectedDoctor} close={() => setModal(null)} book={openBooking} />}
      {modal?.type === 'book' && selectedDoctor && <BookingModal doctor={selectedDoctor} selectedSlot={selectedSlot} setSlot={setSelectedSlot} selectedDate={selectedDate} setDate={setSelectedDate} close={() => setModal(null)} confirm={confirmBooking} />}
    </div>
  );
}

