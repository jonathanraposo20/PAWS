# PAWS – Animal Adoption & Maintenance Management System

A modern, responsive, enterprise-grade Frontend Management System designed for animal shelters, rescue sanctuaries, and adoption organizations (Goa, India context).

Developed as a college capstone frontend prototype engineered for seamless drop-in integration with **PHP + MySQL (MySQLi)** under **XAMPP**.

---

## 🌟 Highlights & Architecture

- **Clean Vanilla Architecture**: Pure HTML5, CSS3 (variables, Flexbox/Grid, CSS animations), and ES6 modular JavaScript.
- **Zero Frontend Framework Lock-in**: No React, Vue, Angular, Node.js, or Tailwind. Runs directly in any modern browser by opening the HTML files or from XAMPP's `htdocs/`.
- **Single Reusable CRUD Engine (`js/ui/table.js`)**: All 9 modules (Animals, Adopters, Adoptions, Foster Care, Donations, Veterinarians, Medical Records, Staff, Volunteers) are powered by a unified, declarative CRUD engine with sorting, pagination, debounced multi-field search, multi-criteria filters, and modal view/edit/delete flows.
- **Single Swap Point (`js/data-service.js`)**: All reads and writes pass exclusively through `DataService`. Every method is annotated with future PHP + MySQLi code examples so the UI never needs redesigning when backend APIs are connected.
- **Responsive & Accessible**: Fully optimized for Desktop (1440px), Small Laptops (1024px), Tablets (768px), and Mobile devices (375px) with off-canvas sidebar drawer, accessible focus trapping, keyboard navigation (`Esc` and `Tab`), and ARIA landmarks.
- **Theme Reactivity**: Complete Light & Dark themes powered by CSS variables, persisted in `localStorage`, and synced live with Chart.js charts.
- **Safety First**: Non-destructive workflows with custom accessible confirmation dialogs and foreign-key relational warning checks (e.g. warning if an animal has active adoption applications or foster placements before deletion).

---

## 📁 Project Directory Structure

```text
paws/
├── login.html                 # Authentication entrypoint (Demo mode with password toggle)
├── index.html                 # App shell + Executive Shelter Dashboard
├── pages/
│   ├── animals.html           # Animals Directory (Table & Photo Card view toggle)
│   ├── adopters.html          # Verified Adopters Directory & ID Proof tracking
│   ├── adoptions.html         # Adoption Applications & Handover Tracker with Status Tabs
│   ├── foster-care.html       # Foster Home Placement & Overdue Date Tracker
│   ├── donations.html         # Donations & Grants with Live Financial Summary Cards
│   ├── veterinarians.html     # Licensed Veterinary Specialists & Clinic Roster
│   ├── medical-records.html   # Animal Medical Ledger & Clinical Diagnosis History
│   ├── staff.html             # Staff Directory & Active Leave Roster
│   ├── volunteers.html        # Volunteer Network & Responsibility Assignments
│   └── settings.html          # Appearance, Table Density, Notification & Reset Controls
├── css/
│   ├── variables.css          # Design tokens (Refined forest-to-sage green palette, radii, spacing)
│   ├── base.css               # Reset, typography (Roboto), utility classes, custom scrollbars
│   ├── layout.css             # App shell, responsive collapsible sidebar, sticky top header
│   ├── components.css         # Reusable buttons, badges, tables, modals, toasts, inputs, pagination
│   ├── pages.css              # Page-specific layouts (Dashboard grid, Animal cards, Login)
│   ├── dark-theme.css         # Complete dark theme color overrides
│   └── style.css              # Master stylesheet importing modular CSS
├── js/
│   ├── app.js                 # App shell initialization, shared header/sidebar, theme controller
│   ├── mock-data.js           # Comprehensive Indian Goa context sample records (12-18 per module)
│   ├── data-service.js        # The ONLY data layer (CRUD in-memory store + future PHP swap point)
│   ├── ui/
│   │   ├── toast.js           # Accessible auto-dismissing toast notifications
│   │   ├── modal.js           # Accessible modal dialogs with focus trap and Esc handling
│   │   ├── confirm.js         # Custom confirmation dialog with relational dependency checking
│   │   ├── table.js           # Generic Reusable CRUD Engine driving all modules
│   │   ├── form-validator.js  # Field validation & cross-date comparison rules
│   │   ├── pagination.js      # Pagination controls with dynamic page-size selector
│   │   └── charts.js          # Chart.js integration with theme-aware dynamic color updates
│   └── modules/
│       ├── dashboard.js       # Live metrics, 12-month trend chart, availability chart, quick actions
│       ├── animals.js         # Animals configuration & card view renderer
│       ├── adopters.js        # Adopters configuration
│       ├── adoptions.js       # Adoptions configuration with status tabs
│       ├── foster-care.js     # Foster Care configuration with overdue highlighting
│       ├── donations.js       # Donations configuration with live summary cards
│       ├── veterinarians.js   # Veterinarians configuration
│       ├── medical-records.js # Medical Records configuration with follow-up tracking
│       ├── staff.js           # Staff configuration with duty leave summary
│       ├── volunteers.js      # Volunteers configuration
│       ├── settings.js        # Browser preferences & demo reset logic
│       └── login.js           # Demo login controller & forgot-password modal
├── assets/
│   ├── images/
│   │   ├── logo.svg           # High-resolution vector PAWS emblem (paw + heart)
│   │   ├── avatar.svg         # Administrator vector avatar
│   │   ├── empty-state.svg    # Empty search results vector illustration
│   │   └── animal-placeholder.svg # Resilient offline fallback pet graphic
│   ├── icons/
│   └── vendor/
│       └── chart.umd.min.js   # Local copy of Chart.js 4.4.7
└── README.md                  # System manual & Future PHP/MySQL backend specification
```

---

## 🚀 How to Run the Application

You can launch and run PAWS in two ways:

### Option A: Direct Browser Launch (No Web Server Required)
1. Double-click or open `login.html` directly in Google Chrome, Microsoft Edge, Mozilla Firefox, or Safari.
2. Click **"Continue as Demo Administrator"** or enter any email and password, then click **Sign In**.
3. You will immediately enter the Dashboard.

### Option B: Local XAMPP Server (`htdocs`)
1. Copy or move the `paws` folder into your XAMPP installation directory:
   - **Windows**: `C:\xampp\htdocs\paws`
2. Start the **Apache** module from the XAMPP Control Panel.
3. Open your browser and navigate to:
   ```text
   http://localhost/paws/login.html
   ```

---

## 🧪 Testing Main User Flows

1. **Authentication Flow**:
   - Open `login.html`.
   - Test the password reveal eye toggle.
   - Click "Forgot password?" to view the demo password reset modal.
   - Click "Continue as Demo Administrator" or enter credentials to enter `index.html`.

2. **Dashboard & Live Analytics**:
   - Observe the 6 live stat cards (computed from the underlying datasets).
   - Review the 12-Month Adoption Trajectory line chart and Shelter Capacity doughnut chart.
   - Click any Quick Action button (**Add Animal**, **Register Adopter**, or **New Adoption**) to launch its modal directly from the Dashboard. Once saved, note that the stat cards and charts update live!

3. **CRUD Operations across All 9 Modules**:
   - **Create**: Click "Add [Item]". Try submitting empty to test validation, enter valid data, and save. A toast notification will appear.
   - **Read / View**: Click the eye icon on any row to open the full detail modal. Notice that foreign keys (such as `animal_id` in Adoptions or Medical Records) display real animal names with details, not raw IDs.
   - **Update / Edit**: Click the pencil icon on any row to prefill the modal form and update fields.
   - **Delete with Safety Check**: Click the trash can icon. If the item has cross-references (for instance, trying to delete an animal referenced in Adoptions or Medical Records), the custom confirmation dialog lists the exact relational warnings before proceeding.

4. **Search, Filter & Sorting**:
   - Type in the search box to see instant debounced results across relevant columns.
   - Change filter dropdowns (e.g. filter Animals by species or adoption status).
   - Click any column header to sort ascending or descending.
   - Change pagination rows per page (5, 10, 25, 50).

5. **Theme & Browser Preferences**:
   - Toggle theme using the Moon/Sun icon in the header or in `pages/settings.html`.
   - Notice that cards, tables, modals, and Chart.js charts adapt to dark mode instantly.
   - In Settings, test changing table row density (Compact vs Comfortable) or resetting demo data.

---

## 🔌 Future Backend Integration (PHP + MySQL / XAMPP)

The frontend has been constructed with strict naming and structural parity with relational databases.

### Module to Future Endpoint & Table Mapping

| Frontend Module | Primary Key ID | Future PHP Endpoint | Future MySQL Table | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Animals** | `animal_id` | `api/animals.php` | `paws_animals` | Rescued animal profile, species, breed, health & adoption status |
| **Adopters** | `adopter_id` | `api/adopters.php` | `paws_adopters` | Verified adopter identity, KYC proof, contact & city |
| **Adoptions** | `adoption_id` | `api/adoptions.php` | `paws_adoptions` | Adoption applications, link `animal_id` & `adopter_id`, status |
| **Foster Care** | `foster_id` | `api/foster_care.php` | `paws_foster_care` | Temporary foster placements, caregiver contact, due dates |
| **Donations** | `donation_id` | `api/donations.php` | `paws_donations` | Financial contributions, receipts, payment modes (UPI, Card, etc.) |
| **Veterinarians** | `vet_id` | `api/veterinarians.php` | `paws_veterinarians` | Licensed veterinary doctors, clinic affiliation & availability |
| **Medical Records** | `record_id` | `api/medical_records.php` | `paws_medical_records` | Clinical diagnoses, surgeries, prescription, follow-up dates |
| **Staff** | `staff_id` | `api/staff.php` | `paws_staff` | Shelter personnel directory, department, duty & leave status |
| **Volunteers** | `volunteer_id` | `api/volunteers.php` | `paws_volunteers` | Community volunteers, skills, weekly availability |
| **Auth / Users** | `user_id` | `api/auth.php` | `paws_users` | Admin & staff credentials (`password_hash`, roles) |

### Single Swap Point: `js/data-service.js`
In the backend phase, you only need to modify `js/data-service.js`:
```javascript
// Example: Future implementation of getAll()
async getAll(moduleName) {
  const response = await fetch(`api/${moduleName}.php?action=list`);
  if (!response.ok) throw new Error('Network error');
  return await response.json();
}
```
All UI forms already use real `name=""` attributes matching MySQL column names, meaning form submission payloads match the expected PHP `$_POST` array structure out of the box.

---

## 🎨 Asset Credits & Third-Party Dependencies

- **Typography**: [Google Fonts - Roboto](https://fonts.google.com/specimen/Roboto) (Apache License 2.0)
- **Icons**: [Font Awesome Free 6.5.1](https://fontawesome.com/) (SIL OFL 1.1 / MIT)
- **Charts**: [Chart.js 4.4.7](https://www.chartjs.org/) (MIT License) - bundled locally in `assets/vendor/chart.umd.min.js`
- **Photography**: Curated animal photography from [Unsplash](https://unsplash.com/) (Free Unsplash License) with built-in SVG fallback placeholders on `onerror`.
- **Branding Assets**: Custom inline SVG logo and avatars crafted specifically for PAWS.

---

## 🔒 Scope Notice
This repository contains the **Frontend Only**. In this phase, data changes persist within browser memory/session storage and reset upon clearing or clicking "Reset Demo Data". No real database or live server credentials are required or implied.
# PAWS
Animal Adoption &amp; Maintenance Management System
