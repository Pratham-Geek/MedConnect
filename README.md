# CareConnect

Patient registration and login use an Express API, MongoDB, hashed passwords, and server-side sessions. Appointment data and clinician accounts remain prototype-only and are not saved to MongoDB.

The Clinician Portal is a front-end demo only. Open it from the navigation and use `doctor@demo.careconnect` / `DemoDoctor123!`. These demo credentials do not authenticate against MongoDB and must never be used for real patient or clinician data.

## Run locally on Windows

1. Install Node.js 20 or newer and MongoDB Community Server. Start the local MongoDB service.
2. In PowerShell, from this project folder, run:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Edit `.env` and set `SESSION_SECRET` to a private random value of at least 32 characters. Keep `.env` out of source control.
4. Install dependencies and start the app:

   ```powershell
   npm install
   npm start
   ```

5. Open <http://localhost:3000>. Do not open `index.html` directly; the forms need the API server.

The configured MongoDB server is `mongodb://localhost:27017/careconnect`, using the `careconnect` database on your local MongoDB server. Patient accounts are stored in the `patients` collection. Passwords are hashed before storage; the browser receives an HTTP-only session cookie. Registration accepts a patient name, mobile number, and password. Sign-in accepts the mobile number or the generated CareConnect ID.

This is a local development setup, not a production-ready medical records system. Use HTTPS, appropriate privacy controls, and a reviewed deployment before handling real patient information.

## Deploy a demo with Render and MongoDB Atlas

1. Push the project, including `render.yaml`, to a private GitHub repository. Do not commit `.env`; it is ignored by Git.
2. Create a MongoDB Atlas cluster and database user. Copy the Atlas connection string and replace its database name with `careconnect`. URL-encode special characters in the database user's password. Restrict Atlas network access to your host's outbound IP addresses where possible.
3. In Render, choose **New + → Blueprint**, connect the GitHub repository, and select it. Render reads `render.yaml` to configure the service.
4. When prompted, enter `MONGODB_URI` using the Atlas connection string. Render generates `SESSION_SECRET` and sets `NODE_ENV=production`.
5. Deploy, then open the Render URL and test patient registration and login.

Render supplies `PORT` automatically. The server trusts one reverse proxy in production so HTTPS session cookies work behind the hosting proxy. The Clinician Portal remains a front-end demo with sample data and is not secure; do not use it or this prototype with real patient information.
