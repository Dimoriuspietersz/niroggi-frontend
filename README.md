<<<<<<< HEAD
# Niroggi Coach — Approved UI + Functional Backend Edition

This package combines the project-manager-approved Niroggi visual direction with the existing Spring Boot-connected frontend.

## Included

- Approved responsive sidebar, header, branding, login artwork, and dashboard styling
- Real coach login through the Spring Boot backend
- Register account button and validated registration modal
- Forgot/reset password flow
- Live dashboard data
- Backend-connected prospects, onboarding, children, interviews, hypothesis, treatment plan, activity plan, schedule, messages, recordings, credentials, and profile pages
- Local React, ReactDOM, and Babel files under `vendor/`
- Approved UI screenshots under `approved-ui-reference/`

## Requirements

- Node.js 18 or newer
- Niroggi Spring Boot backend running at `http://localhost:8080`
- PostgreSQL database configured for the backend

## Run

Double-click:

```text
run-frontend.cmd
```

Or run:

```cmd
npm start
```

Then open:

```text
http://localhost:3000
```

## Development login

```text
Email: coach@niroggi.com
Password: Coach@123
```

The backend must be started with the development seed enabled for this account.

## Register test

Click **Register account** and enter:

```text
First name: Amina
Last name: Silva
Email: amina.coach.demo@niroggi.test
Phone: +94770001122
Password: Coach@123
Confirm password: Coach@123
```

Use a unique email for each registration.

## Backend URL

Default:

```text
http://localhost:8080/api
```

Change it in the browser console:

```javascript
localStorage.setItem("niroggi_api_url", "https://your-api.example.com/api");
location.reload();
```

Restore the local URL:

```javascript
localStorage.removeItem("niroggi_api_url");
location.reload();
```

## Important

This package intentionally keeps the real backend-connected workflow pages. The uploaded approved UI prototype used sample data only; replacing all functional files directly with that prototype would disconnect the application from PostgreSQL and the Spring Boot APIs.
=======
# niroggi-frontend
>>>>>>> 50c51504d6729c241eba8844e226a8f4ad9d6b38
