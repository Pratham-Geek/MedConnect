# CareConnect

Patient and doctor registration use an Express API, MongoDB, hashed passwords, and server-side sessions. Doctor applications are stored with a `pending` status; a doctor cannot sign in until an administrator verifies the credentials and changes the status to `approved` in MongoDB Atlas.

The Clinician Portal authenticates approved doctor accounts through the API. Appointment and patient-record management is not connected, and this prototype is not suitable for real medical records.

## Run locally on Windows

1. Install Node.js 20 or newer and MongoDB Community Server. Start the local MongoDB service.
2. In PowerShell, from this project folder, run:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Edit `.env` and set `SESSION_SECRET` to a private random value of at least 32 characters. Keep `.env` out of source control.
4. Install dependencies:

   ```powershell
   npm install
   ```

5. In one PowerShell window, start the API server:

   ```powershell
   npm run dev:server
   ```

6. In a second PowerShell window, start the React development server:

   ```powershell
   npm run dev
   ```

7. Open the Vite URL shown in the terminal (usually <http://localhost:5173>). The Vite server proxies API requests to the Express server on port 3000.

To run the production build locally, use `npm run build` followed by `npm start`, then open <http://localhost:3000>. Do not open `index.html` directly; the forms need the API server.

The configured MongoDB server is `mongodb://localhost:27017/careconnect`, using the `careconnect` database on your local MongoDB server. Patient accounts are stored in the `patients` collection and doctor applications in the `doctors` collection. Passwords are hashed before storage; the browser receives an HTTP-only session cookie. Patient sign-in accepts the mobile number or generated CareConnect ID. Doctor sign-in uses the professional email and is available only after approval.

To approve a doctor, verify their details outside the app, then in Atlas **Data Explorer** open the `careconnect` database and `doctors` collection. Find the application by email and change its `status` from `pending` to `approved`. Set it to `rejected` to deny sign-in. Never approve an application based only on the submitted form.

This is a local development setup, not a production-ready medical records system. Use HTTPS, appropriate privacy controls, and a reviewed deployment before handling real patient information.

The frontend is built with React and Vite. Express continues to serve the production build and handle the existing MongoDB-backed API.

## Deploy a demo with Render and MongoDB Atlas

1. Push the project, including `render.yaml`, to a private GitHub repository. Do not commit `.env`; it is ignored by Git.
2. Create a MongoDB Atlas cluster and database user with read/write access to the `careconnect` database. Copy the Atlas connection string, use `careconnect` as the database name, and include `authSource=admin`. URL-encode special characters in the database user's password. Restrict Atlas network access to Render's outbound IP addresses where possible.
3. In Render, choose **New + → Blueprint**, connect the GitHub repository, and select it. Render reads `render.yaml` to configure the service.
4. When prompted, enter `MONGODB_URI` using the Atlas connection string. Render generates `SESSION_SECRET` and sets `NODE_ENV=production`.
5. Deploy, then open the Render URL and test patient registration and login.

Render supplies `PORT` automatically. The server trusts one reverse proxy in production so HTTPS session cookies work behind the hosting proxy. Doctor registration details are sensitive personal information; use this only for testing until the app has undergone a full privacy, security, and clinical-data review. Do not use it with real patient information.
