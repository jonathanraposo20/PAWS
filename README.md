# PAWS — Animal Adoption & Shelter Management System

PAWS is a web-based management system for animal shelters and rescue organisations. It brings animal records, adoption applications, foster placements, donations, veterinary care, staff and volunteer records into one dashboard.

The project uses a **vanilla HTML, CSS and JavaScript frontend** with a **PHP 8+ / MySQL (MySQLi) backend**. It is designed to run locally with XAMPP on Windows and MariaDB/MySQL.

> **Project status:** The PHP/MySQL migration is implemented on the `feature/php-mysql-backend` branch. Core modules have been exercised locally against the seeded MariaDB database, but this README does not claim that every edge case or production deployment has been fully certified.

---

## Features

- **Dashboard:** database-backed summary metrics, animal-status breakdown, adoption trend, featured available animals and recent adoption applications.
- **Animal management:** animal profiles, photos, health and adoption statuses, traits, search, filters, sorting and pagination.
- **Adopter management:** contact and address details, identity-proof tracking and dynamically calculated completed-adoption totals.
- **Adoption management:** application lifecycle and linked animal/adopter records.
- **Foster care:** placement records and transactional animal-status synchronisation.
- **Donations:** donor records, payment details, automatically generated receipt numbers and financial summaries.
- **Veterinary management:** veterinarian directory and licence details.
- **Medical records:** diagnoses, treatments, visit and follow-up dates, costs, and linked animals/veterinarians.
- **Staff and volunteers:** staff directory, employment/leave status, volunteer availability and responsibilities.
- **Responsive interface:** desktop, tablet and mobile layouts, light/dark themes, reusable tables, modals, notifications and confirmation dialogs.

## Technology

| Layer | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, vanilla JavaScript (ES modules / shared PAWS core) |
| Backend | PHP 8+ |
| Database | MySQL / MariaDB, InnoDB, utf8mb4 |
| Database access | MySQLi with prepared statements |
| Authentication | PHP sessions, password hashing and verification |
| Authorisation | Role-based access control (RBAC) |
| Request protection | Session-bound CSRF tokens for state-changing requests |
| Local development | XAMPP on Windows or PHP's built-in development server |

No React, Vue, Laravel or Node.js backend is required.

---

## Architecture

The frontend communicates with PHP endpoints through the shared data-service layer. The browser UI does not connect directly to MySQL.

```text
Browser
  |
  | HTML / CSS / vanilla JavaScript
  v
PAWS UI modules
  |
  v
Shared DataService / API client
  |
  | HTTP + JSON + PHP session cookie + CSRF token
  v
PHP API endpoints
  |
  | MySQLi prepared statements
  v
MySQL / MariaDB (paws_db)
```

### Backend API

| Area | Endpoint |
| --- | --- |
| Animals | `api/animals.php` |
| Adopters | `api/adopters.php` |
| Adoptions | `api/adoptions.php` |
| Foster care | `api/foster-care.php` |
| Donations | `api/donations.php` |
| Veterinarians | `api/veterinarians.php` |
| Medical records | `api/medical_records.php` |
| Staff | `api/staff.php` |
| Volunteers | `api/volunteers.php` |
| Dashboard aggregates | `api/dashboard.php` |

The endpoints use JSON response envelopes and standard HTTP status codes. List endpoints support relevant search/filter/sort and pagination parameters. Writes are protected by authentication, role checks and CSRF validation.

### Database model

The schema in `database/schema.sql` creates the `paws_db` database and these ten tables:

1. `users` — application accounts and roles
2. `animals` — animal profiles and status
3. `adopters` — adopter identity and contact records
4. `adoptions` — applications linking animals and adopters
5. `foster_care` — foster placements linked to animals
6. `donations` — donor contributions and receipts
7. `veterinarians` — veterinary professionals
8. `medical_records` — clinical records linked to animals and veterinarians
9. `staff` — shelter employees
10. `volunteers` — volunteer records

Foreign keys protect relational integrity. Adoption and foster-care changes use transactional status synchronisation for the related animal record.

---

## Setup — Windows / XAMPP

### 1. Install and start services

Install XAMPP with PHP 8+ and MySQL/MariaDB. Start the **MySQL** service from the XAMPP Control Panel. Apache is optional if you use PHP's built-in development server in step 5.

### 2. Create the database

Open phpMyAdmin at `http://localhost/phpmyadmin` or use the MySQL command line.

Import these files in order:

1. `database/schema.sql` — creates `paws_db` and all tables.
2. `database/seed.sql` — inserts the sample shelter records.

The seed script intentionally does **not** insert a user with a hardcoded password.

### 3. Configure the database connection

Copy:

```text
config/database.example.php
```

to:

```text
config/database.php
```

Set the host, port, database name, username and password for your local MySQL/MariaDB installation. A typical local XAMPP setup uses:

- Host: `127.0.0.1`
- Port: `3306`
- Database: `paws_db`
- Username: `root`
- Password: your local MySQL password (often blank on a fresh XAMPP installation)

**Never commit `config/database.php` or real credentials.** The local configuration file is excluded from version control. For other environments, the connector also supports `PAWS_DB_HOST`, `PAWS_DB_PORT`, `PAWS_DB_NAME`, `PAWS_DB_USER` and `PAWS_DB_PASS` environment variables.

### 4. Create the first administrator

Generate a password hash with the PHP CLI. Replace the example password with a strong password of your own:

```powershell
& "C:\xampp\php\php.exe" -r "echo password_hash('ChooseYourOwnStrongPassword', PASSWORD_DEFAULT), PHP_EOL;"
```

Copy the generated hash and run this SQL in phpMyAdmin (replace the placeholder with the hash):

```sql
INSERT INTO users (full_name, email, password_hash, role, is_active)
VALUES ('Shelter Admin', 'admin@paws-shelter.org', 'PASTE_GENERATED_HASH_HERE', 'admin', 1);
```

Do not put a plaintext password in the database.

### 5. Run the application

From the project root in PowerShell:

```powershell
& "C:\xampp\php\php.exe" -S 127.0.0.1:8096
```

Keep that terminal window open, then visit:

```text
http://127.0.0.1:8096/login.html
```

If port 8096 is already in use, choose another available port and use that same port in the browser URL.

---

## Testing the application

After signing in with the administrator account:

1. Open the dashboard and check that the summary metrics and charts load from the database.
2. Open each management module and confirm the seeded records appear.
3. Try creating, editing and deleting a temporary record in a safe test database.
4. Create a pending adoption for a test animal and verify that its adoption status updates to **Pending**.
5. Test search, filters, sorting and pagination.
6. Test invalid form data and verify that the API returns a validation response.
7. Sign out and confirm that protected API requests require authentication.

### Verification notes

During development, the local MariaDB setup was used to verify login, seeded module loading, dashboard loading, and selected create/delete flows. A temporary animal and pending adoption were also used to verify the related animal-status update; the temporary records were removed afterward.

Automated checks reported during development included PHP linting, JavaScript syntax checks, HTTP authentication/method checks and browser tests using mocked responses. These are not a substitute for exhaustive live-database testing. In particular, all CRUD combinations, permission boundaries, CSRF failure cases, duplicate constraints, foreign-key conflicts and production deployment settings should be tested before real-world use.

The dashboard's sanctuary activity-feed panel is currently static because a dedicated activity-log table and event pipeline have not been implemented.

---

## Security design

- Passwords are stored as hashes and verified with PHP's password APIs.
- Database queries use MySQLi prepared statements for user-supplied values.
- Sessions use HttpOnly and SameSite cookie settings, strict session mode and session ID rotation at authentication boundaries.
- Authenticated endpoints verify that the account still exists and is active.
- Role checks restrict write operations to permitted roles.
- State-changing requests require a session-bound CSRF token.
- Input validation, allowlisted sort columns, foreign keys and conflict responses help protect data integrity.
- Detailed database exceptions are logged server-side; generic errors are returned to the client.

This describes the implemented application safeguards, not a claim of a completed independent security certification. Before public deployment, configure HTTPS, secure database credentials, backups, server-side rate limiting, production error logging and least-privilege database access.

---

## Repository structure

```text
paws/
├── api/                  # PHP JSON endpoints
├── assets/               # Images, icons and vendor assets
├── config/
│   └── database.example.php
├── css/                  # Styles, themes and responsive layout
├── database/
│   ├── schema.sql        # Database and table definitions
│   └── seed.sql          # Sample records (no default user password)
├── includes/             # DB connection, auth, validation and response helpers
├── js/
│   ├── modules/          # Dashboard and management modules
│   ├── ui/               # Shared tables, forms, modals and utilities
│   └── paws-core.js      # Shared PAWS core and data-service integration
├── pages/                # Application page markup
├── index.html
└── login.html
```

---

## Current limitations / next steps

- The sanctuary activity feed is static; a persistent activity log is not yet implemented.
- The project has been verified locally in development, but full production hardening and exhaustive edge-case testing remain.
- Configure a production web server, HTTPS, environment secrets, database backups and monitoring before deployment.
- Add automated integration tests against a disposable MySQL/MariaDB database.

## Project branch

Active implementation branch: `feature/php-mysql-backend`

The `main` branch is kept separate from this development branch.
