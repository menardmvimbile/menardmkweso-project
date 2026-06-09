<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Admin Development Manual - Mango Executive Lodge</title>
    <style>
        @page {
            margin: 20mm 15mm 25mm 15mm;
            font-family: 'DejaVu Sans', sans-serif;
        }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 11pt;
            line-height: 1.6;
            color: #1a1a1a;
        }
        h1 {
            font-size: 24pt;
            color: #1e3a5f;
            border-bottom: 3px solid #1e3a5f;
            padding-bottom: 10px;
            margin-top: 30px;
        }
        h2 {
            font-size: 18pt;
            color: #1e3a5f;
            border-bottom: 2px solid #c0c0c0;
            padding-bottom: 6px;
            margin-top: 25px;
        }
        h3 {
            font-size: 14pt;
            color: #2c5282;
            margin-top: 20px;
        }
        h4 {
            font-size: 12pt;
            color: #2d3748;
            margin-top: 15px;
        }
        p {
            margin: 8px 0;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
            font-size: 10pt;
        }
        th, td {
            border: 1px solid #a0aec0;
            padding: 6px 10px;
            text-align: left;
            vertical-align: top;
        }
        th {
            background-color: #1e3a5f;
            color: white;
        }
        tr:nth-child(even) {
            background-color: #f0f4f8;
        }
        code {
            font-family: 'DejaVu Sans Mono', monospace;
            font-size: 9pt;
            background: #edf2f7;
            padding: 1px 4px;
            border-radius: 3px;
        }
        pre {
            font-family: 'DejaVu Sans Mono', monospace;
            font-size: 8.5pt;
            background: #1a202c;
            color: #e2e8f0;
            padding: 12px 16px;
            border-radius: 5px;
            overflow-x: auto;
            line-height: 1.4;
            margin: 12px 0;
            page-break-inside: avoid;
        }
        pre code {
            background: transparent;
            color: inherit;
            padding: 0;
            font-size: 8.5pt;
        }
        .note {
            background: #ebf8ff;
            border-left: 4px solid #3182ce;
            padding: 10px 14px;
            margin: 15px 0;
            border-radius: 4px;
        }
        .warning {
            background: #fffaf0;
            border-left: 4px solid #dd6b20;
            padding: 10px 14px;
            margin: 15px 0;
            border-radius: 4px;
        }
        .cover-page {
            text-align: center;
            padding-top: 180px;
            page-break-after: always;
        }
        .cover-page h1 {
            font-size: 32pt;
            border: none;
            margin-bottom: 5px;
        }
        .cover-page .subtitle {
            font-size: 16pt;
            color: #4a5568;
        }
        .cover-page .meta {
            margin-top: 50px;
            font-size: 12pt;
            color: #718096;
        }
        .cover-page .version {
            margin-top: 30px;
            font-size: 14pt;
            color: #1e3a5f;
        }
        .toc {
            page-break-after: always;
        }
        .toc h2 {
            border: none;
            text-align: center;
            font-size: 20pt;
        }
        .toc ul {
            list-style: none;
            padding-left: 0;
        }
        .toc ul li {
            padding: 4px 0;
            border-bottom: 1px dotted #cbd5e0;
        }
        .toc ul li a {
            color: #2b6cb0;
            text-decoration: none;
        }
        .badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 8pt;
            font-weight: bold;
            color: white;
        }
        .badge-green { background: #38a169; }
        .badge-blue { background: #3182ce; }
        .badge-red { background: #e53e3e; }
        .badge-orange { background: #dd6b20; }
        .badge-purple { background: #805ad5; }
        .badge-gray { background: #718096; }
        .flow-diagram {
            text-align: center;
            margin: 20px 0;
        }
        .flow-diagram pre {
            display: inline-block;
            text-align: left;
        }
        .section-break {
            page-break-before: always;
        }
        ul, ol {
            margin: 8px 0;
            padding-left: 25px;
        }
        li {
            margin: 3px 0;
        }
        .endpoint {
            background: #f7fafc;
            border: 1px solid #e2e8f0;
            border-radius: 5px;
            padding: 10px 14px;
            margin: 10px 0;
            page-break-inside: avoid;
        }
        .endpoint .method {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 3px;
            font-weight: bold;
            font-size: 9pt;
            color: white;
            margin-right: 8px;
        }
        .method-get { background: #38a169; }
        .method-post { background: #3182ce; }
        .method-put { background: #dd6b20; }
        .method-delete { background: #e53e3e; }
        .endpoint .path {
            font-family: 'DejaVu Sans Mono', monospace;
            font-size: 10pt;
        }
        .endpoint .desc {
            margin-top: 4px;
            font-size: 9pt;
            color: #4a5568;
        }
    </style>
</head>
<body>

<!-- ==================== COVER PAGE ==================== -->
<div class="cover-page">
    <h1>Mango Executive Lodge</h1>
    <div class="subtitle">Admin Development Manual</div>
    <div class="version">Version 1.0</div>
    <div class="meta">
        <strong>Project:</strong> LODGE-IS (Lodge Information System)<br>
        <strong>Framework:</strong> Laravel 12 + React 19<br>
        <strong>Database:</strong> SQLite (supports MySQL, PostgreSQL, SQL Server)<br>
        <strong>Last Updated:</strong> May 2026
    </div>
</div>

<!-- ==================== TABLE OF CONTENTS ==================== -->
<div class="toc">
    <h2>Table of Contents</h2>
    <ul>
        <li><strong>1.</strong> <a href="#ch1">System Overview</a></li>
        <li><strong>2.</strong> <a href="#ch2">Technology Stack</a></li>
        <li><strong>3.</strong> <a href="#ch3">System Architecture</a></li>
        <li><strong>4.</strong> <a href="#ch4">Development Environment Setup</a></li>
        <li><strong>5.</strong> <a href="#ch5">Project Structure</a></li>
        <li><strong>6.</strong> <a href="#ch6">Database Schema</a></li>
        <li><strong>7.</strong> <a href="#ch7">Models &amp; Eloquent ORM</a></li>
        <li><strong>8.</strong> <a href="#ch8">API Reference</a></li>
        <li><strong>9.</strong> <a href="#ch9">Authentication &amp; Authorization</a></li>
        <li><strong>10.</strong> <a href="#ch10">Role-Based Access Control (RBAC)</a></li>
        <li><strong>11.</strong> <a href="#ch11">Module Development Guide</a></li>
        <li style="padding-left: 20px;">11.1 Room Management</li>
        <li style="padding-left: 20px;">11.2 Booking Management</li>
        <li style="padding-left: 20px;">11.3 Payment Processing</li>
        <li style="padding-left: 20px;">11.4 News / Articles</li>
        <li style="padding-left: 20px;">11.5 Video Management</li>
        <li style="padding-left: 20px;">11.6 Payroll System</li>
        <li style="padding-left: 20px;">11.7 Purchases</li>
        <li style="padding-left: 20px;">11.8 Reports &amp; Analytics</li>
        <li style="padding-left: 20px;">11.9 User Management</li>
        <li style="padding-left: 20px;">11.10 Settings</li>
        <li><strong>12.</strong> <a href="#ch12">Business Logic Deep Dive</a></li>
        <li><strong>13.</strong> <a href="#ch13">PDF Generation</a></li>
        <li><strong>14.</strong> <a href="#ch14">File Uploads &amp; Storage</a></li>
        <li><strong>15.</strong> <a href="#ch15">Frontend SPA Architecture</a></li>
        <li><strong>16.</strong> <a href="#ch16">Testing</a></li>
        <li><strong>17.</strong> <a href="#ch17">Deployment Guide</a></li>
        <li><strong>18.</strong> <a href="#ch18">Common Development Tasks</a></li>
    </ul>
</div>

<!-- ==================== CHAPTER 1 ==================== -->
<h1 id="ch1">1. System Overview</h1>

<p>Mango Executive Lodge is a full-stack lodge/hotel management system built with <strong>Laravel 12</strong> (backend API) and <strong>React 19</strong> (frontend SPA). The system manages room bookings, payments, payroll, purchases, news articles, video content, and website settings.</p>

<h3>Core Capabilities</h3>
<ul>
    <li><strong>Public Website:</strong> Room browsing, booking submission, news/articles, videos, contact</li>
    <li><strong>Admin Dashboard:</strong> Real-time stats, revenue tracking, occupancy rates</li>
    <li><strong>Booking Engine:</strong> Conflict detection, status workflow (pending → confirmed → cancelled)</li>
    <li><strong>Payment Processing:</strong> Multiple payment methods, auto-receipts (PDF for thermal printers)</li>
    <li><strong>Payroll System:</strong> Percentage-based deductions (PAYE, Health Insurance, Social Security), CSV bulk import</li>
    <li><strong>Purchase Tracking:</strong> Categorized expense management with PDF/CSV export</li>
    <li><strong>Content Management:</strong> News articles with markdown editor, video uploads</li>
    <li><strong>User Management:</strong> 6 role levels with granular permission control</li>
    <li><strong>Reporting:</strong> Booking stats, revenue analytics, PDF downloads, Excel exports</li>
</ul>

<div class="note">
    <strong>Developer Note:</strong> The system was built using Laravel 12 (released Q1 2025). Key differences from Laravel 11 include updated bootstrap/app.php configuration, streamlined middleware registration, and improved Sanctum integration.
</div>

<!-- ==================== CHAPTER 2 ==================== -->
<h1 id="ch2">2. Technology Stack</h1>

<h3>Backend (PHP 8.2+)</h3>
<table>
    <tr><th>Package</th><th>Version</th><th>Purpose</th></tr>
    <tr><td>Laravel Framework</td><td>^12.0</td><td>Web framework (MVC)</td></tr>
    <tr><td>Laravel Sanctum</td><td>^4.3</td><td>API token authentication</td></tr>
    <tr><td>barryvdh/laravel-dompdf</td><td>^3.1</td><td>PDF generation (receipts, reports)</td></tr>
    <tr><td>Laravel Tinker</td><td>^2.10.1</td><td>REPL for debugging</td></tr>
    <tr><td>Laravel Pail</td><td>^1.2.2</td><td>Log viewer (dev)</td></tr>
    <tr><td>PHPUnit</td><td>^11.5.50</td><td>Testing framework</td></tr>
</table>

<h3>Frontend (React 19 + Vite)</h3>
<table>
    <tr><th>Package</th><th>Version</th><th>Purpose</th></tr>
    <tr><td>React</td><td>^19.2.4</td><td>UI library</td></tr>
    <tr><td>React Router DOM</td><td>^7.14.1</td><td>Client-side routing</td></tr>
    <tr><td>@tanstack/react-query</td><td>^5.99.0</td><td>Server state / data fetching</td></tr>
    <tr><td>React Hook Form</td><td>^7.72.1</td><td>Form validation</td></tr>
    <tr><td>Framer Motion</td><td>^12.38.0</td><td>Animations</td></tr>
    <tr><td>Lucide React</td><td>^1.8.0</td><td>Icons</td></tr>
    <tr><td>date-fns</td><td>^4.1.0</td><td>Date utilities</td></tr>
    <tr><td>react-hot-toast</td><td>^2.6.0</td><td>Notifications</td></tr>
    <tr><td>react-datepicker</td><td>^9.1.0</td><td>Date picker</td></tr>
    <tr><td>react-image-gallery</td><td>^2.1.2</td><td>Image carousel</td></tr>
    <tr><td>@uiw/react-md-editor</td><td>^4.1.0</td><td>Markdown editor (news)</td></tr>
    <tr><td>Axios</td><td>^1.11.0</td><td>HTTP client</td></tr>
    <tr><td>Vite</td><td>^8.0.8</td><td>Build tool</td></tr>
</table>

<h3>Database</h3>
<ul>
    <li><strong>Default:</strong> SQLite (<code>database/database.sqlite</code>)</li>
    <li><strong>Supported:</strong> MySQL 8+, MariaDB 10+, PostgreSQL 15+, SQL Server 2019+</li>
</ul>

<!-- ==================== CHAPTER 3 ==================== -->
<h1 id="ch3" class="section-break">3. System Architecture</h1>

<p>The system follows the <strong>MVC (Model-View-Controller)</strong> architectural pattern with a layered API structure:</p>

<div class="flow-diagram">
<pre>
┌─────────────────────────────────────────────────────────────┐
│                       Routes Layer                            │
│              (routes/api.php, routes/web.php)                 │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTP Requests
┌─────────────────────────▼───────────────────────────────────┐
│                      Middleware Layer                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ auth:sanctum │→ │   staff      │→ │     admin        │  │
│  │ (Auth check) │  │ (Role check) │  │  (Admin role)    │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                     Controllers Layer                         │
│  AuthCtrl, RoomCtrl, BookingCtrl, PaymentCtrl, PayrollCtrl   │
│  PurchaseCtrl, NewsCtrl, VideoCtrl, UserCtrl, SettingsCtrl   │
│  DashboardCtrl, ReportCtrl, RoomImageCtrl                    │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                        Models Layer                           │
│     Eloquent ORM with Relationships (10 models)              │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                      Database Layer                           │
│  SQLite / MySQL / MariaDB / PostgreSQL / SQL Server          │
└─────────────────────────────────────────────────────────────┘
</pre>
</div>

<h3>Request Lifecycle</h3>
<ol>
    <li><strong>HTTP Request</strong> hits <code>public/index.php</code></li>
    <li><strong>Routing:</strong> <code>routes/api.php</code> matches the URL pattern</li>
    <li><strong>Middleware:</strong> Sanctum authenticates the token, then staff/admin middleware checks roles</li>
    <li><strong>Controller:</strong> Processes request, validates input, calls models</li>
    <li><strong>Model:</strong> Eloquent ORM queries the database</li>
    <li><strong>Response:</strong> Returns JSON response to the client</li>
</ol>

<h3>Configuration: bootstrap/app.php</h3>
<pre><code>&lt;?php
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'admin' => \App\Http\Middleware\AdminMiddleware::class,
            'staff' => \App\Http\Middleware\StaffMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();</code></pre>

<!-- ==================== CHAPTER 4 ==================== -->
<h1 id="ch4" class="section-break">4. Development Environment Setup</h1>

<h3>Prerequisites</h3>
<ul>
    <li>PHP 8.2+ with extensions: BCMath, Ctype, Fileinfo, JSON, Mbstring, OpenSSL, PDO, Tokenizer, XML</li>
    <li>Composer 2.x</li>
    <li>Node.js 18+ and npm 9+</li>
    <li>SQLite (built into PHP) or your preferred database</li>
</ul>

<h3>Step-by-Step Setup</h3>
<pre><code># 1. Clone the repository
git clone &lt;repository-url&gt; lodge-is
cd lodge-is/backend

# 2. Install PHP dependencies
composer install

# 3. Create environment file
copy .env.example .env
# OR on Linux/Mac: cp .env.example .env

# 4. Generate application key
php artisan key:generate

# 5. Configure .env file (edit as needed)
#    DB_CONNECTION=sqlite   (default, no further config needed)
#    For MySQL: DB_CONNECTION=mysql, DB_HOST=127.0.0.1, DB_PORT=3306,
#               DB_DATABASE=lodge, DB_USERNAME=root, DB_PASSWORD=

# 6. Create SQLite database file (for SQLite)
#    Already done by artisan migrate if file doesn't exist

# 7. Run database migrations
php artisan migrate

# 8. Install NPM dependencies
npm install

# 9. Build frontend assets
npm run build

# 10. Start development servers (uses concurrently)
composer run dev

# Or start manually:
#   php artisan serve
#   npm run dev        (in another terminal for Vite hot-reload)
</code></pre>

<h3>Quick Setup (Single Command)</h3>
<pre><code>composer run setup</code></pre>
<p>This runs: composer install → copy .env → key:generate → migrate → npm install → npm run build</p>

<span id="env-config"></span>
<h3>Environment Configuration</h3>
<table>
    <tr><th>Variable</th><th>Default</th><th>Description</th></tr>
    <tr><td>APP_NAME</td><td>Laravel</td><td>Application name</td></tr>
    <tr><td>APP_ENV</td><td>local</td><td>Environment (local, production)</td></tr>
    <tr><td>APP_DEBUG</td><td>true</td><td>Enable debug mode (false in production)</td></tr>
    <tr><td>APP_URL</td><td>http://localhost</td><td>Application URL</td></tr>
    <tr><td>DB_CONNECTION</td><td>sqlite</td><td>Database driver</td></tr>
    <tr><td>SESSION_DRIVER</td><td>database</td><td>Session storage</td></tr>
    <tr><td>CACHE_STORE</td><td>database</td><td>Cache driver</td></tr>
    <tr><td>QUEUE_CONNECTION</td><td>database</td><td>Queue driver</td></tr>
    <tr><td>FILESYSTEM_DISK</td><td>local</td><td>File storage disk</td></tr>
    <tr><td>MAIL_MAILER</td><td>log</td><td>Mail driver (log for dev)</td></tr>
</table>

<div class="note">
    <strong>Note:</strong> BCRYPT_ROUNDS=12 can be set in .env for increased password hashing cost. Default is 10.
</div>

<!-- ==================== CHAPTER 5 ==================== -->
<h1 id="ch5" class="section-break">5. Project Structure</h1>

<pre><code>backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/          # 13 controllers
│   │   │   ├── AuthController.php          # Register, login, logout, profile
│   │   │   ├── BookingController.php       # Bookings CRUD + status management
│   │   │   ├── DashboardController.php     # Admin dashboard stats
│   │   │   ├── NewsController.php          # Articles CRUD
│   │   │   ├── PaymentController.php       # Payments + receipt PDF
│   │   │   ├── PayrollController.php       # Payroll + CSV/PDF export
│   │   │   ├── PurchaseController.php      # Purchases CRUD + export
│   │   │   ├── ReportController.php        # Booking analytics + PDF
│   │   │   ├── RoomController.php          # Rooms CRUD
│   │   │   ├── RoomImageController.php     # Room image uploads
│   │   │   ├── SettingsController.php       # Key-value settings
│   │   │   ├── UserController.php          # Staff user management
│   │   │   └── VideoController.php         # Video uploads CRUD
│   │   └── Middleware/
│   │       ├── AdminMiddleware.php          # super_admin, admin roles
│   │       └── StaffMiddleware.php          # super_admin, admin, manager, accountant, cashier
│   ├── Models/                    # 10 Eloquent models
│   │   ├── Booking.php
│   │   ├── News.php
│   │   ├── Payment.php
│   │   ├── Payroll.php
│   │   ├── Purchase.php
│   │   ├── Room.php
│   │   ├── RoomImage.php
│   │   ├── Setting.php
│   │   ├── User.php
│   │   └── Video.php
│   └── Providers/
│       └── AppServiceProvider.php
├── bootstrap/
│   └── app.php                    # Application bootstrap + middleware registration
├── config/                        # 13 configuration files
├── database/
│   ├── factories/                  # Model factories (testing)
│   ├── migrations/                 # 17 migration files
│   └── seeders/                    # Database seeders
├── public/
│   └── index.php                   # Entry point
├── resources/
│   ├── css/
│   ├── js/                         # React SPA
│   │   ├── api/                    # API client setup
│   │   ├── assets/                 # Static assets
│   │   ├── components/             # Reusable React components
│   │   ├── context/                # Auth, Theme, Language contexts
│   │   ├── layouts/                # PublicLayout, AdminLayout
│   │   ├── pages/                  # Page components
│   │   │   ├── admin/              # Admin dashboard pages
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── views/                      # Blade templates
│       ├── reports/                # PDF report templates
│       └── welcome.blade.php       # SPA fallback
├── routes/
│   ├── api.php                     # API route definitions
│   ├── console.php                 # Artisan commands
│   └── web.php                     # SPA fallback route
├── storage/                        # Logs, cache, uploads
├── tests/                          # PHPUnit tests
├── .env.example
├── artisan
├── composer.json
├── package.json
├── vite.config.js
└── phpunit.xml
</code></pre>

<!-- ==================== CHAPTER 6 ==================== -->
<h1 id="ch6" class="section-break">6. Database Schema</h1>

<p>The database consists of <strong>10 tables</strong> defined across <strong>17 migration files</strong>.</p>

<h3>Entity Relationship Summary</h3>
<div class="flow-diagram">
<pre>
Users ──┬── Bookings ──── Payments
        │
        └── Purchases (recorded_by)
        └── Payroll   (prepared_by)
        └── Payments  (received_by)

Rooms ───┬── RoomImages
         └── Bookings

Settings (key-value store, no FK relationships)
News     (standalone)
Videos   (standalone)
</pre>
</div>

<h3>Table: users</h3>
<table>
    <tr><th>Column</th><th>Type</th><th>Constraints</th></tr>
    <tr><td>id</td><td>BIGINT</td><td>PK, Auto-increment</td></tr>
    <tr><td>name</td><td>STRING(255)</td><td>Required</td></tr>
    <tr><td>email</td><td>STRING(255)</td><td>UNIQUE, Required</td></tr>
    <tr><td>email_verified_at</td><td>TIMESTAMP</td><td>Nullable</td></tr>
    <tr><td>password</td><td>STRING(255)</td><td>Hashed (bcrypt)</td></tr>
    <tr><td>role</td><td>STRING(255)</td><td>Default: 'client'</td></tr>
    <tr><td>remember_token</td><td>STRING(100)</td><td>Nullable</td></tr>
    <tr><td>created_at / updated_at</td><td>TIMESTAMP</td><td>Auto-managed</td></tr>
</table>

<h3>Table: rooms</h3>
<table>
    <tr><th>Column</th><th>Type</th><th>Constraints</th></tr>
    <tr><td>id</td><td>BIGINT</td><td>PK, Auto-increment</td></tr>
    <tr><td>name</td><td>STRING(255)</td><td>Required</td></tr>
    <tr><td>type</td><td>STRING(255)</td><td>Required (e.g., Standard, Deluxe, Suite)</td></tr>
    <tr><td>price_per_night</td><td>DECIMAL(10,2)</td><td>Required</td></tr>
    <tr><td>capacity</td><td>INTEGER</td><td>Required</td></tr>
    <tr><td>description</td><td>TEXT</td><td>Required</td></tr>
    <tr><td>status</td><td>ENUM</td><td>available, booked, maintenance</td></tr>
</table>

<h3>Table: room_images</h3>
<table>
    <tr><th>Column</th><th>Type</th><th>Constraints</th></tr>
    <tr><td>id</td><td>BIGINT</td><td>PK</td></tr>
    <tr><td>room_id</td><td>BIGINT</td><td>FK → rooms.id (CASCADE DELETE)</td></tr>
    <tr><td>image_path</td><td>STRING</td><td>Required</td></tr>
    <tr><td>is_primary</td><td>BOOLEAN</td><td>Default: false</td></tr>
</table>

<h3>Table: bookings</h3>
<table>
    <tr><th>Column</th><th>Type</th><th>Constraints</th></tr>
    <tr><td>id</td><td>BIGINT</td><td>PK</td></tr>
    <tr><td>room_id</td><td>BIGINT</td><td>FK → rooms.id (CASCADE DELETE)</td></tr>
    <tr><td>user_id</td><td>BIGINT</td><td>FK → users.id (SET NULL), Nullable</td></tr>
    <tr><td>guest_name</td><td>STRING(255)</td><td>Required</td></tr>
    <tr><td>guest_email</td><td>STRING(255)</td><td>Required</td></tr>
    <tr><td>guest_phone</td><td>STRING(50)</td><td>Required</td></tr>
    <tr><td>check_in</td><td>DATE</td><td>Required</td></tr>
    <tr><td>check_out</td><td>DATE</td><td>Required</td></tr>
    <tr><td>total_price</td><td>DECIMAL(10,2)</td><td>Required</td></tr>
    <tr><td>status</td><td>ENUM</td><td>pending, confirmed, cancelled</td></tr>
    <tr><td>special_requests</td><td>TEXT</td><td>Nullable</td></tr>
</table>

<h3>Table: payments</h3>
<table>
    <tr><th>Column</th><th>Type</th><th>Constraints</th></tr>
    <tr><td>id</td><td>BIGINT</td><td>PK</td></tr>
    <tr><td>booking_id</td><td>BIGINT</td><td>FK → bookings.id (CASCADE DELETE)</td></tr>
    <tr><td>amount</td><td>DECIMAL(10,2)</td><td>Required</td></tr>
    <tr><td>payment_method</td><td>STRING</td><td>cash, card, mobile_money, bank_transfer</td></tr>
    <tr><td>status</td><td>STRING</td><td>completed, pending, refunded</td></tr>
    <tr><td>transaction_reference</td><td>STRING(255)</td><td>Nullable</td></tr>
    <tr><td>received_by</td><td>BIGINT</td><td>FK → users.id (SET NULL), Nullable</td></tr>
</table>

<h3>Table: payroll</h3>
<table>
    <tr><th>Column</th><th>Type</th><th>Description</th></tr>
    <tr><td>id</td><td>BIGINT</td><td>PK</td></tr>
    <tr><td>employee_name</td><td>STRING(255)</td><td>Employee full name</td></tr>
    <tr><td>employee_role</td><td>STRING(100)</td><td>Job title</td></tr>
    <tr><td>pay_period</td><td>STRING(20)</td><td>e.g., "May 2026"</td></tr>
    <tr><td>basic_salary</td><td>DECIMAL(12,2)</td><td>Base salary</td></tr>
    <tr><td>allowances</td><td>DECIMAL(12,2)</td><td>Additional allowances (default: 0)</td></tr>
    <tr><td>health_insurance_percentage</td><td>DECIMAL(5,2)</td><td>% for health insurance</td></tr>
    <tr><td>paye_percentage</td><td>DECIMAL(5,2)</td><td>% for PAYE tax</td></tr>
    <tr><td>social_security_percentage</td><td>DECIMAL(5,2)</td><td>% for social security</td></tr>
    <tr><td>health_insurance</td><td>DECIMAL(12,2)</td><td>Computed: basic_salary × health_insurance%</td></tr>
    <tr><td>paye</td><td>DECIMAL(12,2)</td><td>Computed: basic_salary × paye%</td></tr>
    <tr><td>social_security</td><td>DECIMAL(12,2)</td><td>Computed: basic_salary × social_security%</td></tr>
    <tr><td>other_deductions</td><td>DECIMAL(12,2)</td><td>Other flat deductions</td></tr>
    <tr><td>deductions</td><td>DECIMAL(12,2)</td><td>Sum of all deductions</td></tr>
    <tr><td>net_salary</td><td>DECIMAL(12,2)</td><td>Gross - Total Deductions</td></tr>
    <tr><td>status</td><td>ENUM</td><td>draft, approved, paid</td></tr>
    <tr><td>prepared_by</td><td>BIGINT</td><td>FK → users.id</td></tr>
    <tr><td>approved_at</td><td>TIMESTAMP</td><td>Nullable</td></tr>
    <tr><td>paid_at</td><td>TIMESTAMP</td><td>Nullable</td></tr>
</table>

<h3>Table: purchases</h3>
<table>
    <tr><th>Column</th><th>Type</th><th>Constraints</th></tr>
    <tr><td>id</td><td>BIGINT</td><td>PK</td></tr>
    <tr><td>description</td><td>STRING(255)</td><td>Required</td></tr>
    <tr><td>category</td><td>STRING</td><td>supplies, maintenance, utilities, equipment, other</td></tr>
    <tr><td>supplier</td><td>STRING(255)</td><td>Nullable</td></tr>
    <tr><td>amount</td><td>DECIMAL(12,2)</td><td>Required</td></tr>
    <tr><td>purchase_date</td><td>DATE</td><td>Required</td></tr>
    <tr><td>payment_method</td><td>ENUM</td><td>cash, bank_transfer, cheque, mobile_money</td></tr>
    <tr><td>reference_number</td><td>STRING(100)</td><td>Nullable</td></tr>
    <tr><td>notes</td><td>TEXT</td><td>Nullable</td></tr>
    <tr><td>recorded_by</td><td>BIGINT</td><td>FK → users.id (CASCADE DELETE)</td></tr>
</table>

<h3>Table: news</h3>
<table>
    <tr><th>Column</th><th>Type</th><th>Constraints</th></tr>
    <tr><td>id</td><td>BIGINT</td><td>PK</td></tr>
    <tr><td>title</td><td>STRING(255)</td><td>Required</td></tr>
    <tr><td>slug</td><td>STRING(255)</td><td>UNIQUE, Auto-generated from title</td></tr>
    <tr><td>content</td><td>TEXT</td><td>Required (markdown)</td></tr>
    <tr><td>excerpt</td><td>TEXT</td><td>Nullable</td></tr>
    <tr><td>cover_image</td><td>STRING</td><td>Nullable (path to storage)</td></tr>
    <tr><td>published_at</td><td>TIMESTAMP</td><td>Nullable</td></tr>
</table>

<h3>Table: videos</h3>
<table>
    <tr><th>Column</th><th>Type</th><th>Constraints</th></tr>
    <tr><td>id</td><td>BIGINT</td><td>PK</td></tr>
    <tr><td>title</td><td>STRING(255)</td><td>Required</td></tr>
    <tr><td>description</td><td>TEXT</td><td>Nullable</td></tr>
    <tr><td>video_path</td><td>STRING(255)</td><td>Path in storage</td></tr>
    <tr><td>is_active</td><td>BOOLEAN</td><td>Default: true</td></tr>
</table>

<h3>Table: settings</h3>
<table>
    <tr><th>Column</th><th>Type</th><th>Constraints</th></tr>
    <tr><td>id</td><td>BIGINT</td><td>PK</td></tr>
    <tr><td>key</td><td>STRING(255)</td><td>UNIQUE</td></tr>
    <tr><td>value</td><td>TEXT</td><td>Nullable</td></tr>
    <tr><td>type</td><td>STRING</td><td>text (default) or image</td></tr>
</table>

<p><strong>Special Setting Keys:</strong> <code>website_visitor_count</code>, <code>website_maintenance_mode</code>, <code>hero_bg_image</code>, <code>about_us_image</code>, <code>rooms_section_bg_image</code>, <code>news_section_bg_image</code>, <code>promo_video</code></p>

<!-- ==================== CHAPTER 7 ==================== -->
<h1 id="ch7" class="section-break">7. Models &amp; Eloquent ORM</h1>

<h3>Model Relationships Map</h3>
<table>
    <tr><th>Model</th><th>Relationships</th></tr>
    <tr><td>User</td><td>HasApiTokens, HasFactory, Notifiable (traits)</td></tr>
    <tr><td>Room</td><td>hasMany(RoomImage), hasMany(Booking)</td></tr>
    <tr><td>RoomImage</td><td>belongsTo(Room)</td></tr>
    <tr><td>Booking</td><td>belongsTo(Room)->with('images'), belongsTo(User), hasMany(Payment)</td></tr>
    <tr><td>Payment</td><td>belongsTo(Booking), belongsTo(User, 'received_by')</td></tr>
    <tr><td>Payroll</td><td>belongsTo(User, 'prepared_by')</td></tr>
    <tr><td>Purchase</td><td>belongsTo(User, 'recorded_by')</td></tr>
    <tr><td>News</td><td>Auto-slug generation via boot() method</td></tr>
    <tr><td>Video</td><td>None (standalone)</td></tr>
    <tr><td>Setting</td><td>None (standalone key-value store)</td></tr>
</table>

<h3>Key Model: News (Auto-Slug Generation)</h3>
<pre><code>class News extends Model
{
    protected $fillable = ['title', 'slug', 'content', 'excerpt', 'cover_image', 'published_at'];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($news) {
            if (empty($news->slug)) {
                $news->slug = Str::slug($news->title);
            }
        });

        static::updating(function ($news) {
            if ($news->isDirty('title') && !$news->isDirty('slug')) {
                $news->slug = Str::slug($news->title);
            }
        });
    }
}</code></pre>

<h3>Key Model: Booking (Date Casting)</h3>
<pre><code>class Booking extends Model
{
    protected $casts = [
        'check_in'    => 'date',    // Casts to Carbon date
        'check_out'   => 'date',
        'total_price' => 'float',
    ];

    public function room() {
        return $this->belongsTo(Room::class)->with('images');
    }
    public function payments() {
        return $this->hasMany(Payment::class);
    }
}</code></pre>

<!-- ==================== CHAPTER 8 ==================== -->
<h1 id="ch8" class="section-break">8. API Reference</h1>

<p>Base URL: <code>/api</code> | Auth: <code>Authorization: Bearer {token}</code></p>

<h3>8.1 Public Routes (No Auth Required)</h3>

<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/auth/register</span>
    <div class="desc">Register a new user (role defaults to 'client')</div>
    <div><strong>Body:</strong> name, email, password, password_confirmation</div>
    <div><strong>Response:</strong> 201 { user, token }</div>
</div>

<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/auth/login</span>
    <div class="desc">Login and receive Sanctum token</div>
    <div><strong>Body:</strong> email, password</div>
    <div><strong>Response:</strong> { user, token }</div>
</div>

<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/rooms</span>
    <div class="desc">List all rooms with images &amp; confirmed bookings. Query: ?limit=N</div>
</div>

<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/rooms/{id}</span>
    <div class="desc">Get single room with images &amp; confirmed bookings</div>
</div>

<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/news</span>
    <div class="desc">List all news articles (ordered by published_at desc)</div>
</div>

<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/news/{slug}</span>
    <div class="desc">Get single news article by slug</div>
</div>

<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/videos</span>
    <div class="desc">List active videos (public only sees is_active=true)</div>
</div>

<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/settings</span>
    <div class="desc">Get all public settings (key-value pairs)</div>
</div>

<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/bookings</span>
    <div class="desc">Public booking submission (status=pending). Checks date conflicts.</div>
</div>

<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/visitors/increment</span>
    <div class="desc">Increment website visitor counter</div>
</div>

<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/visitors/count</span>
    <div class="desc">Get current visitor count</div>
</div>

<h3>8.2 Authenticated Routes (auth:sanctum)</h3>

<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/auth/logout</span>
    <div class="desc">Revoke current API token</div>
</div>

<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/auth/me</span>
    <div class="desc">Get current authenticated user info</div>
</div>

<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/auth/change-password</span>
    <div class="desc">Change password. Body: current_password, new_password, new_password_confirmation</div>
</div>

<div class="endpoint">
    <span class="method method-put">PUT</span> <span class="path">/auth/profile</span>
    <div class="desc">Update profile (name, email)</div>
</div>

<h3>8.3 Staff Routes (Middleware: staff)</h3>
<p><strong>Allowed Roles:</strong> super_admin, admin, manager, accountant, cashier</p>

<h4>Rooms</h4>
<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/rooms</span>
    <div class="desc">Create room. Body: name, type, price_per_night, capacity, description, status</div>
</div>
<div class="endpoint">
    <span class="method method-put">PUT</span> <span class="path">/rooms/{id}</span>
    <div class="desc">Update room (partial updates supported)</div>
</div>
<div class="endpoint">
    <span class="method method-delete">DELETE</span> <span class="path">/rooms/{id}</span>
    <div class="desc">Delete room (cascade deletes images &amp; bookings)</div>
</div>

<h4>Room Images</h4>
<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/rooms/{roomId}/images</span>
    <div class="desc">Upload images (multiple). First image auto-set as primary. Body: images[]</div>
</div>
<div class="endpoint">
    <span class="method method-put">PUT</span> <span class="path">/rooms/{roomId}/images/{imageId}/primary</span>
    <div class="desc">Set image as primary (resets all others)</div>
</div>
<div class="endpoint">
    <span class="method method-delete">DELETE</span> <span class="path">/rooms/{roomId}/images/{imageId}</span>
    <div class="desc">Delete image from DB and storage</div>
</div>

<h4>News</h4>
<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/news</span>
    <div class="desc">Create article. Body: title, content, excerpt?, cover_image?, published_at?</div>
</div>
<div class="endpoint">
    <span class="method method-put">PUT</span> <span class="path">/news/{id}</span>
    <div class="desc">Update article</div>
</div>
<div class="endpoint">
    <span class="method method-delete">DELETE</span> <span class="path">/news/{id}</span>
    <div class="desc">Delete article (removes cover image from storage)</div>
</div>

<h4>Videos</h4>
<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/videos</span>
    <div class="desc">Upload video. Body: title, video_file (max 100MB), description?, is_active?</div>
</div>
<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/videos/{id}</span>
    <div class="desc">Update video (POST, not PUT, due to multipart). Body: title, description?, is_active?, video_file?</div>
</div>
<div class="endpoint">
    <span class="method method-delete">DELETE</span> <span class="path">/videos/{id}</span>
    <div class="desc">Delete video (removes file from storage)</div>
</div>

<h4>Bookings</h4>
<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/bookings</span>
    <div class="desc">List all bookings with room &amp; payments. Query: ?limit=N</div>
</div>
<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/bookings</span>
    <div class="desc">Staff creates booking (can set status, record payment). Body: room_id, guest_name, guest_email, guest_phone, check_in, check_out, total_price, status?, payment_method?, payment_amount?, transaction_reference?</div>
</div>
<div class="endpoint">
    <span class="method method-put">PUT</span> <span class="path">/bookings/{id}/status</span>
    <div class="desc">Update booking status. Body: status (pending|confirmed|cancelled)</div>
</div>

<h4>Payments</h4>
<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/payments</span>
    <div class="desc">List all payments with booking &amp; receiver info</div>
</div>
<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/payments</span>
    <div class="desc">Record payment. Body: booking_id, amount, payment_method, transaction_reference?</div>
</div>
<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/payments/{id}/receipt</span>
    <div class="desc">Download PDF receipt (80mm thermal printer format)</div>
</div>

<h4>Dashboard &amp; Reports</h4>
<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/dashboard/stats</span>
    <div class="desc">Get dashboard statistics (rooms, bookings, revenue, visitors, etc.)</div>
</div>
<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/reports/bookings?start_date=&amp;end_date=</span>
    <div class="desc">Detailed booking analytics with trends, occupancy, payment methods, expenses</div>
</div>
<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/reports/download?start_date=&amp;end_date=</span>
    <div class="desc">Download booking report as PDF</div>
</div>

<h4>Purchases (Accountant Module)</h4>
<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/purchases?category=&amp;from=&amp;to=</span>
    <div class="desc">List purchases (paginated 20/page). Includes total sum.</div>
</div>
<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/purchases/download?category=&amp;from=&amp;to=</span>
    <div class="desc">Download purchase report as PDF</div>
</div>
<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/purchases/download/excel</span>
    <div class="desc">Download purchases as CSV (Excel-compatible with BOM)</div>
</div>
<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/purchases</span>
    <div class="desc">Create purchase record</div>
</div>
<div class="endpoint">
    <span class="method method-put">PUT</span> <span class="path">/purchases/{id}</span>
    <div class="desc">Update purchase</div>
</div>
<div class="endpoint">
    <span class="method method-delete">DELETE</span> <span class="path">/purchases/{id}</span>
    <div class="desc">Delete purchase</div>
</div>

<h4>Payroll</h4>
<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/payroll?pay_period=&amp;status=</span>
    <div class="desc">List payroll entries with filters</div>
</div>
<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/payroll/download?pay_period=</span>
    <div class="desc">Download payroll report as PDF</div>
</div>
<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/payroll/download/excel?pay_period=</span>
    <div class="desc">Download payroll as CSV (Excel-compatible)</div>
</div>
<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/payroll/template</span>
    <div class="desc">Download CSV template for bulk upload</div>
</div>
<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/payroll/upload</span>
    <div class="desc">Bulk import payroll from CSV. Body: file (CSV)</div>
</div>
<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/payroll</span>
    <div class="desc">Create single payroll entry (auto-calculates deductions)</div>
</div>
<div class="endpoint">
    <span class="method method-put">PUT</span> <span class="path">/payroll/{id}</span>
    <div class="desc">Update payroll entry (auto-recalculates). Can set status: draft, approved, paid</div>
</div>
<div class="endpoint">
    <span class="method method-delete">DELETE</span> <span class="path">/payroll/{id}</span>
    <div class="desc">Delete payroll entry (cannot delete if status=paid)</div>
</div>

<h3>8.4 Admin Routes (Middleware: staff + admin)</h3>
<p><strong>Allowed Roles:</strong> super_admin, admin</p>

<div class="endpoint">
    <span class="method method-get">GET</span> <span class="path">/users</span>
    <div class="desc">List all users (except 'admin' role users)</div>
</div>
<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/users</span>
    <div class="desc">Create staff user. Body: name, email, password, role</div>
</div>
<div class="endpoint">
    <span class="method method-delete">DELETE</span> <span class="path">/users/{id}</span>
    <div class="desc">Delete user (cannot delete admin users)</div>
</div>
<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/users/{id}/reset-password</span>
    <div class="desc">Reset user password. Body: password. Cannot reset other admin's password.</div>
</div>
<div class="endpoint">
    <span class="method method-post">POST</span> <span class="path">/settings</span>
    <div class="desc">Update site settings (text + file uploads). Maintenance mode requires super_admin.</div>
</div>

<!-- ==================== CHAPTER 9 ==================== -->
<h1 id="ch9" class="section-break">9. Authentication &amp; Authorization</h1>

<h3>Authentication (Laravel Sanctum)</h3>
<p>The system uses <strong>Laravel Sanctum 4.3</strong> for API token authentication.</p>

<h4>Token Flow</h4>
<ol>
    <li>User registers via <code>POST /api/auth/register</code> → receives <code>plainTextToken</code></li>
    <li>User logs in via <code>POST /api/auth/login</code> → receives <code>plainTextToken</code></li>
    <li>All subsequent API requests include header: <code>Authorization: Bearer {token}</code></li>
    <li>Middleware <code>auth:sanctum</code> validates the token</li>
    <li>Logout calls <code>$user->currentAccessToken()->delete()</code> to revoke the token</li>
</ol>

<h4>Token Configuration (config/sanctum.php)</h4>
<table>
    <tr><th>Setting</th><th>Value</th></tr>
    <tr><td>stateful</td><td>localhost, localhost:3000, 127.0.0.1, 127.0.0.1:8000</td></tr>
    <tr><td>expiration</td><td>null (never expires by default)</td></tr>
    <tr><td>token_prefix</td><td>empty</td></tr>
</table>

<h4>AuthController Methods</h4>
<pre><code>register(Request):      Creates user (role=client), returns token
login(Request):         Validates credentials, returns token
logout(Request):        Revokes current token
me(Request):            Returns authenticated user
changePassword(Request): Validates current password, updates to new
updateProfile(Request):  Updates name and email</code></pre>

<h3>Authorization (Custom Middleware)</h3>

<h4>StaffMiddleware</h4>
<pre><code>class StaffMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $allowedRoles = ['super_admin', 'admin', 'manager', 'accountant', 'cashier'];

        if ($user && in_array($user->role, $allowedRoles)) {
            return $next($request);
        }

        return response()->json(['message' => 'Unauthorized. Staff access required.'], 403);
    }
}</code></pre>

<h4>AdminMiddleware</h4>
<pre><code>class AdminMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user() && in_array($request->user()->role, ['super_admin', 'admin'])) {
            return $next($request);
        }
        return response()->json(['message' => 'Unauthorized. Admin access required.'], 403);
    }
}</code></pre>

<h3>Middleware Registration (bootstrap/app.php)</h3>
<pre><code>$middleware->alias([
    'admin' => \App\Http\Middleware\AdminMiddleware::class,
    'staff' => \App\Http\Middleware\StaffMiddleware::class,
]);</code></pre>

<!-- ==================== CHAPTER 10 ==================== -->
<h1 id="ch10" class="section-break">10. Role-Based Access Control (RBAC)</h1>

<h3>Role Hierarchy</h3>
<table>
    <tr><th>Role</th><th>Staff Access</th><th>Admin Access</th><th>Description</th></tr>
    <tr><td><code>super_admin</code></td><td style="color:#38a169;">Yes</td><td style="color:#38a169;">Yes</td><td>Full system access including maintenance mode</td></tr>
    <tr><td><code>admin</code></td><td style="color:#38a169;">Yes</td><td style="color:#38a169;">Yes</td><td>Full admin access except maintenance mode toggle</td></tr>
    <tr><td><code>manager</code></td><td style="color:#38a169;">Yes</td><td style="color:#e53e3e;">No</td><td>Operational management (rooms, bookings, news)</td></tr>
    <tr><td><code>accountant</code></td><td style="color:#38a169;">Yes</td><td style="color:#e53e3e;">No</td><td>Financial operations (payroll, purchases, payments)</td></tr>
    <tr><td><code>cashier</code></td><td style="color:#38a169;">Yes</td><td style="color:#e53e3e;">No</td><td>Payment handling only</td></tr>
    <tr><td><code>client</code></td><td style="color:#e53e3e;">No</td><td style="color:#e53e3e;">No</td><td>Registered guest (public access only)</td></tr>
</table>

<h3>Route Protection Flow</h3>
<pre><code>Route::middleware('auth:sanctum')->group(function () {
    // Any authenticated user (including clients)

    Route::middleware('staff')->group(function () {
        // super_admin, admin, manager, accountant, cashier

        Route::middleware('admin')->group(function () {
            // super_admin, admin (nested inside staff)
        });
    });
});</code></pre>

<div class="warning">
    <strong>Important:</strong> The <code>admin</code> middleware is nested <em>inside</em> the <code>staff</code> group. This means admin routes require BOTH staff-level access AND admin-level access. If you add a new route under the admin group, ensure the user has both permissions.
</div>

<!-- ==================== CHAPTER 11 ==================== -->
<h1 id="ch11" class="section-break">11. Module Development Guide</h1>

<!-- 11.1 Rooms -->
<h2>11.1 Room Management</h2>

<p><strong>Controller:</strong> <code>RoomController</code> | <strong>Model:</strong> <code>Room</code> | <strong>Related:</strong> <code>RoomImage</code>, <code>RoomImageController</code></p>

<h3>Key Features</h3>
<ul>
    <li>CRUD operations for rooms (name, type, price, capacity, description, status)</li>
    <li>Room status: <code>available</code>, <code>booked</code>, <code>maintenance</code></li>
    <li>Multiple images per room with primary image support</li>
    <li>First uploaded image auto-set as primary</li>
    <li>Public read-only access; staff-only write access</li>
</ul>

<h3>Room Status Lifecycle</h3>
<pre><code>available ──(booking confirmed)──► booked
available ──(manual update)──────► maintenance
maintenance ──(manual update)────► available
booked ──(booking cancelled)─────► available (if no other confirmed bookings)</code></pre>

<h3>Extending: Adding a New Room Field</h3>
<ol>
    <li>Create migration: <code>php artisan make:migration add_amenities_to_rooms_table</code></li>
    <li>Add column to <code>$fillable</code> in <code>app/Models/Room.php</code></li>
    <li>Add validation rule in <code>RoomController@store</code> and <code>@update</code></li>
    <li>Update the React frontend form component</li>
</ol>

<!-- 11.2 Bookings -->
<h2>11.2 Booking Management</h2>

<p><strong>Controller:</strong> <code>BookingController</code> | <strong>Model:</strong> <code>Booking</code></p>

<h3>Booking Status Workflow</h3>
<pre><code>pending ──► confirmed
   │
   └──► cancelled</code></pre>

<h3>Booking Conflict Detection Logic</h3>
<p>The system uses a comprehensive date overlap check:</p>
<pre><code>$conflict = Booking::where('room_id', $validated['room_id'])
    ->where('status', 'confirmed')
    ->where(function ($query) use ($validated) {
        // Scenario 1: New booking starts during existing booking
        $query->whereBetween('check_in', [$validated['check_in'], $validated['check_out']])
              // Scenario 2: New booking ends during existing booking
              ->orWhereBetween('check_out', [$validated['check_in'], $validated['check_out']])
              // Scenario 3: New booking completely surrounds existing booking
              ->orWhere(function ($q) use ($validated) {
                  $q->where('check_in', '<=', $validated['check_in'])
                    ->where('check_out', '>=', $validated['check_out']);
              });
    })->exists();</code></pre>

<h3>Booking Confirmation Side Effects</h3>
<p>When a booking is confirmed:</p>
<ol>
    <li>Room status updated to <code>booked</code></li>
    <li>All conflicting <strong>pending</strong> bookings are <strong>cancelled</strong></li>
    <li>SMS notifications are logged to <code>storage/logs/sms.log</code>:
        <ul>
            <li>Declined guests receive cancellation message</li>
            <li>Approved guest receives confirmation message</li>
        </ul>
    </li>
</ol>

<h3>Staff Booking with Payment</h3>
<p>Staff can create a booking and record a payment simultaneously:</p>
<pre><code>POST /api/bookings
{
    "room_id": 1,
    "guest_name": "John Doe",
    "guest_email": "john@example.com",
    "guest_phone": "+255712345678",
    "check_in": "2026-06-01",
    "check_out": "2026-06-03",
    "total_price": 400000,
    "status": "confirmed",
    "payment_method": "cash",
    "payment_amount": 400000,
    "transaction_reference": "TXN-001"
}</code></pre>

<!-- 11.3 Payments -->
<h2>11.3 Payment Processing</h2>

<p><strong>Controller:</strong> <code>PaymentController</code> | <strong>Model:</strong> <code>Payment</code></p>

<h3>Payment Methods</h3>
<ul>
    <li><code>cash</code></li>
    <li><code>card</code></li>
    <li><code>mobile_money</code></li>
    <li><code>bank_transfer</code></li>
</ul>

<h3>Payment Statuses</h3>
<ul>
    <li><code>completed</code></li>
    <li><code>pending</code></li>
    <li><code>refunded</code></li>
</ul>

<h3>Auto-Confirmation on Payment</h3>
<p>Recording a payment for a booking will:</p>
<ol>
    <li>Create the payment record</li>
    <li>Automatically confirm the booking (if not already confirmed)</li>
    <li>Set room status to <code>booked</code></li>
    <li>Cancel conflicting pending bookings</li>
    <li>Send SMS notifications</li>
</ol>

<h3>PDF Receipt</h3>
<p>Receipts are generated as PDF using dompdf with <strong>80mm thermal printer format</strong>:</p>
<pre><code>// Custom paper size: 80mm width = ~226.77pt
$customPaper = array(0, 0, 226.77, 650);
$pdf->setPaper($customPaper, 'portrait');</code></pre>

<!-- 11.4 News -->
<h2>11.4 News / Articles</h2>

<p><strong>Controller:</strong> <code>NewsController</code> | <strong>Model:</strong> <code>News</code></p>

<h3>Features</h3>
<ul>
    <li>Auto-generates URL-friendly <code>slug</code> from title (on create and title update)</li>
    <li>Supports optional <code>cover_image</code> upload (max 2MB, stored in <code>public/news/</code>)</li>
    <li>Content supports markdown (frontend uses <code>@uiw/react-md-editor</code>)</li>
    <li><code>published_at</code> defaults to current timestamp if not provided</li>
</ul>

<h3>Adding a New Field to News</h3>
<ol>
    <li>Create migration: <code>php artisan make:migration add_author_to_news_table</code></li>
    <li>Add <code>author</code> to <code>protected $fillable</code> in News model</li>
    <li>Add <code>'author' => 'nullable|string|max:255'</code> validation in controller</li>
    <li>Update React frontend form and detail page</li>
</ol>

<!-- 11.5 Videos -->
<h2>11.5 Video Management</h2>

<p><strong>Controller:</strong> <code>VideoController</code> | <strong>Model:</strong> <code>Video</code></p>

<h3>Upload Specifications</h3>
<table>
    <tr><th>Property</th><th>Value</th></tr>
    <tr><td>Accepted formats</td><td>mp4, webm, ogg, quicktime</td></tr>
    <tr><td>Max file size</td><td>100MB (102400 KB)</td></tr>
    <tr><td>Storage path</td><td><code>public/videos/</code></td></tr>
    <tr><td>Staff visibility</td><td>Staff sees all videos; public only sees <code>is_active=true</code></td></tr>
</table>

<div class="note">
    <strong>Note:</strong> Video updates use <code>POST</code> instead of <code>PUT</code> because of multipart/form-data handling. The route <code>/videos/{id}</code> with POST is used for updates.
</div>

<!-- 11.6 Payroll -->
<h2>11.6 Payroll System</h2>

<p><strong>Controller:</strong> <code>PayrollController</code> | <strong>Model:</strong> <code>Payroll</code> (table: <code>payroll</code>)</p>

<h3>Payroll Calculation Formula</h3>
<pre><code>Gross Salary       = basic_salary + allowances
Health Insurance   = basic_salary × (health_insurance_percentage / 100)
PAYE Tax           = basic_salary × (paye_percentage / 100)
Social Security    = basic_salary × (social_security_percentage / 100)
Total Deductions   = health_insurance + paye + social_security + other_deductions
Net Salary         = Gross Salary - Total Deductions</code></pre>

<h3>Payroll Status Workflow</h3>
<pre><code>draft ──► approved ──► paid

Constraints:
- Cannot delete a 'paid' entry
- Setting status to 'approved' sets approved_at timestamp
- Setting status to 'paid' sets paid_at timestamp</code></pre>

<h3>CSV Bulk Import</h3>
<ol>
    <li>Download template: <code>GET /api/payroll/template</code></li>
    <li>Fill in employee data (UTF-8 with BOM for Excel compatibility)</li>
    <li>Upload: <code>POST /api/payroll/upload</code> with <code>file</code> field (max 5MB)</li>
    <li>System validates required fields and auto-calculates deductions</li>
</ol>

<h3>CSV Template Format</h3>
<pre><code>Employee Name,Role,Pay Period,Basic Salary,Allowances,Health Insurance %,PAYE %,Social Security %,Other Deductions,Notes
Jane Doe,Receptionist,May 2026,500000.00,45000.00,3.0,15.0,5.0,12000.00,NHIF 3% PAYE 15% SS 5%</code></pre>

<!-- 11.7 Purchases -->
<h2>11.7 Purchases</h2>

<p><strong>Controller:</strong> <code>PurchaseController</code> | <strong>Model:</strong> <code>Purchase</code></p>

<h3>Purchase Categories</h3>
<ul>
    <li><code>supplies</code></li>
    <li><code>maintenance</code></li>
    <li><code>utilities</code></li>
    <li><code>equipment</code></li>
    <li><code>other</code></li>
</ul>

<h3>Payment Methods for Purchases</h3>
<ul>
    <li><code>cash</code></li>
    <li><code>bank_transfer</code></li>
    <li><code>cheque</code></li>
    <li><code>mobile_money</code></li>
</ul>

<h3>Filtering &amp; Export</h3>
<p>Purchases support filtering by <code>category</code>, <code>from</code> (date), and <code>to</code> (date). Results can be exported to PDF or CSV (Excel-compatible). Pagination: 20 per page.</p>

<!-- 11.8 Reports -->
<h2>11.8 Reports &amp; Analytics</h2>

<p><strong>Controller:</strong> <code>ReportController</code>, <code>DashboardController</code></p>

<h3>Report Metrics</h3>
<table>
    <tr><th>Metric</th><th>Source</th><th>Description</th></tr>
    <tr><td>Status distribution</td><td>Bookings</td><td>Count per status (pending/confirmed/cancelled)</td></tr>
    <tr><td>Revenue history</td><td>Bookings (confirmed)</td><td>Monthly revenue over date range</td></tr>
    <tr><td>Popular rooms</td><td>Bookings count</td><td>Top 5 most booked rooms</td></tr>
    <tr><td>Occupancy rate</td><td>Confirmed bookings</td><td>Unique rooms occupied / total rooms</td></tr>
    <tr><td>Occupancy change</td><td>vs previous period</td><td>Trend comparison</td></tr>
    <tr><td>Payment methods</td><td>Payments</td><td>Count &amp; total per method</td></tr>
    <tr><td>Expense categories</td><td>Purchases</td><td>Spending breakdown</td></tr>
    <tr><td>Revenue change</td><td>vs previous period</td><td>Percentage revenue change</td></tr>
    <tr><td>Net income</td><td>Payments - Purchases</td><td>Total received minus expenses</td></tr>
</table>

<h3>Dashboard Stats (GET /api/dashboard/stats)</h3>
<pre><code>{
    "total_rooms": 10,
    "available_rooms": 5,
    "total_bookings": 150,
    "pending_bookings": 3,
    "total_revenue": 50000000.00,
    "total_news": 8,
    "visitor_count": 1250,
    "website_maintenance_mode": "inactive"
}</code></pre>

<!-- 11.9 Users -->
<h2>11.9 User Management</h2>

<p><strong>Controller:</strong> <code>UserController</code> | <strong>Model:</strong> <code>User</code></p>

<h3>User Operations (Admin Only)</h3>
<ul>
    <li><strong>List users:</strong> Shows all users except the 'admin' role</li>
    <li><strong>Create user:</strong> Can assign any role (super_admin, admin, manager, accountant, cashier, client)</li>
    <li><strong>Delete user:</strong> Cannot delete users with <code>role=admin</code></li>
    <li><strong>Reset password:</strong> Cannot reset other admin's passwords (only own)</li>
</ul>

<div class="warning">
    <strong>Security:</strong> The admin role (note: lowercase 'admin' in code) is protected from deletion and external password reset. This is a safety measure to prevent accidental lockout.
</div>

<!-- 11.10 Settings -->
<h2>11.10 Settings</h2>

<p><strong>Controller:</strong> <code>SettingsController</code> | <strong>Model:</strong> <code>Setting</code></p>

<h3>Key-Value Store</h3>
<p>Settings use a flexible key-value pattern with type support:</p>
<table>
    <tr><th>Type</th><th>Description</th></tr>
    <tr><td><code>text</code></td><td>Plain text values (strings, numbers)</td></tr>
    <tr><td><code>image</code></td><td>Image file paths (stored in <code>public/settings/</code>)</td></tr>
    <tr><td><code>video</code></td><td>Video file paths (stored in <code>public/settings/</code>)</td></tr>
</table>

<h3>Known Setting Keys</h3>
<table>
    <tr><th>Key</th><th>Type</th><th>Purpose</th></tr>
    <tr><td><code>website_visitor_count</code></td><td>text</td><td>Auto-incremented by visitor tracking</td></tr>
    <tr><td><code>website_maintenance_mode</code></td><td>text</td><td>'active' or 'inactive'</td></tr>
    <tr><td><code>website_maintenance_message</code></td><td>text</td><td>Message shown during maintenance</td></tr>
    <tr><td><code>hero_bg_image</code></td><td>image</td><td>Hero section background</td></tr>
    <tr><td><code>about_us_image</code></td><td>image</td><td>About Us section image</td></tr>
    <tr><td><code>rooms_section_bg_image</code></td><td>image</td><td>Rooms section background</td></tr>
    <tr><td><code>news_section_bg_image</code></td><td>image</td><td>News section background</td></tr>
    <tr><td><code>promo_video</code></td><td>video</td><td>Promotional video</td></tr>
</table>

<div class="warning">
    <strong>Important:</strong> Only users with <code>super_admin</code> role can toggle maintenance mode or set maintenance messages. This is enforced in <code>SettingsController@update</code>.
</div>

<!-- ==================== CHAPTER 12 ==================== -->
<h1 id="ch12" class="section-break">12. Business Logic Deep Dive</h1>

<h3>12.1 Booking Conflict Detection</h3>
<p>The booking system checks for overlaps against <strong>confirmed</strong> bookings only (pending bookings don't block availability). Three overlap scenarios are checked:</p>
<ol>
    <li>New booking's check-in falls within an existing booking's date range</li>
    <li>New booking's check-out falls within an existing booking's date range</li>
    <li>New booking completely surrounds an existing booking</li>
</ol>

<h3>12.2 Cascading Booking Confirmation</h3>
<p>When a booking is confirmed (either via status update, payment recording, or staff creation):</p>
<ol>
    <li>Room status → <code>booked</code></li>
    <li>Find ALL other <strong>pending</strong> bookings with overlapping dates for the same room</li>
    <li>Set their status → <code>cancelled</code></li>
    <li>Log SMS notification for each cancelled booking to <code>storage/logs/sms.log</code></li>
    <li>Log SMS notification for the confirmed booking</li>
</ol>

<h3>12.3 Booking Cancellation Cleanup</h3>
<p>When a booking is cancelled:</p>
<ol>
    <li>Check if the room has any other active confirmed bookings whose check-out date is today or in the future</li>
    <li>If NO other confirmed bookings exist → set room status → <code>available</code></li>
</ol>

<h3>12.4 SMS Logging (Notification System)</h3>
<p>The system uses a <strong>file-based SMS logging</strong> approach. Messages are written to <code>storage/logs/sms.log</code> with timestamps. This is designed as a stub that can be replaced with an actual SMS gateway (e.g., Twilio, Africa's Talking) by replacing the <code>file_put_contents</code> calls with API calls.</p>

<h3>12.5 Payroll Auto-Calculation</h3>
<p>Payroll entries auto-calculate all deduction amounts from percentages when created or updated:</p>
<pre><code>// When creating or updating, if any salary/deduction field changes:
$basic  = $data['basic_salary'];
$health = $basic * ($healthPct / 100);
$paye   = $basic * ($payePct / 100);
$ss     = $basic * ($ssPct / 100);
$data['health_insurance'] = $health;
$data['paye']             = $paye;
$data['social_security']  = $ss;
$data['deductions']       = $health + $paye + $ss + $other;
$data['net_salary']       = $basic + $allowances - $data['deductions'];</code></pre>

<h3>12.6 Visitor Tracking</h3>
<p>Visitor count is stored as a <code>Setting</code> with key <code>website_visitor_count</code>. Each page visit calls <code>POST /api/visitors/increment</code> to increment the counter. No visitor IP or user agent data is stored.</p>

<!-- ==================== CHAPTER 13 ==================== -->
<h1 id="ch13" class="section-break">13. PDF Generation</h1>

<p>The system uses <strong>barryvdh/laravel-dompdf</strong> (v3.1) for PDF generation.</p>

<h3>PDF Templates (Blade Views)</h3>
<table>
    <tr><th>Template</th><th>Used By</th><th>Content</th></tr>
    <tr><td><code>resources/views/reports/booking_report.blade.php</code></td><td>ReportController@downloadPdf</td><td>Booking details, revenue, date range</td></tr>
    <tr><td><code>resources/views/reports/payment_receipt.blade.php</code></td><td>PaymentController@downloadReceipt</td><td>Payment receipt (80mm thermal format)</td></tr>
    <tr><td><code>resources/views/reports/payroll_report.blade.php</code></td><td>PayrollController@downloadPdf</td><td>Payroll summary with totals</td></tr>
    <tr><td><code>resources/views/reports/purchase_report.blade.php</code></td><td>PurchaseController@downloadPdf</td><td>Purchase list with filters</td></tr>
</table>

<h3>Generating a PDF Programmatically</h3>
<pre><code>use Barryvdh\DomPDF\Facade\Pdf;

// Basic usage
$pdf = Pdf::loadView('reports.booking_report', [
    'bookings' => $bookings,
    'general'  => $general,
    'start_date' => $startDate,
    'end_date'   => $endDate,
]);

// Custom paper size (thermal receipt printer: 80mm × ~230mm)
$customPaper = array(0, 0, 226.77, 650);
$pdf->setPaper($customPaper, 'portrait');

// Download
return $pdf->download("report-{$startDate}-to-{$endDate}.pdf");

// Stream in browser (alternative)
return $pdf->stream();</code></pre>

<!-- ==================== CHAPTER 14 ==================== -->
<h1 id="ch14" class="section-break">14. File Uploads &amp; Storage</h1>

<h3>Storage Configuration</h3>
<table>
    <tr><th>Disk</th><th>Driver</th><th>Root Path</th></tr>
    <tr><td><code>local</code></td><td>local</td><td><code>storage/app/</code></td></tr>
    <tr><td><code>public</code></td><td>local</td><td><code>storage/app/public/</code></td></tr>
</table>

<h3>Symbolic Link</h3>
<pre><code>php artisan storage:link
# Creates: public/storage → storage/app/public/</code></pre>

<h3>Upload Directories</h3>
<table>
    <tr><th>Content</th><th>Disk</th><th>Path</th><th>Max Size</th></tr>
    <tr><td>Room images</td><td>public</td><td><code>rooms/</code></td><td>2MB per image</td></tr>
    <tr><td>News cover images</td><td>public</td><td><code>news/</code></td><td>2MB</td></tr>
    <tr><td>Videos</td><td>public</td><td><code>videos/</code></td><td>100MB</td></tr>
    <tr><td>Settings images/videos</td><td>public</td><td><code>settings/</code></td><td>4MB (images), 100MB (videos)</td></tr>
</table>

<h3>File Upload Pattern</h3>
<pre><code>// Store file
$path = $request->file('cover_image')->store('news', 'public');

// Delete old file
Storage::disk('public')->delete($existingPath);

// Delete on record deletion
if ($news->cover_image) {
    Storage::disk('public')->delete($news->cover_image);
}</code></pre>

<!-- ==================== CHAPTER 15 ==================== -->
<h1 id="ch15" class="section-break">15. Frontend SPA Architecture</h1>

<h3>Entry Point: <code>resources/js/main.jsx</code></h3>
<p>The React SPA is served by Laravel's <code>routes/web.php</code> which catches all non-API routes and returns the Blade view containing the React app.</p>

<h3>Key Frontend Packages</h3>
<table>
    <tr><th>Package</th><th>Role</th></tr>
    <tr><td>React Router v7</td><td>Client-side routing (<code>/rooms</code>, <code>/admin/*</code>, etc.)</td></tr>
    <tr><td>@tanstack/react-query</td><td>Data fetching with caching, auto-refetch</td></tr>
    <tr><td>React Hook Form</td><td>Form state management and validation</td></tr>
    <tr><td>Axios</td><td>HTTP client for API calls with Bearer token</td></tr>
    <tr><td>Framer Motion</td><td>Page transitions and animations</td></tr>
</table>

<h3>Context Providers</h3>
<table>
    <tr><th>Context</th><th>Purpose</th></tr>
    <tr><td><code>AuthContext</code></td><td>User authentication state, token management, role info</td></tr>
    <tr><td><code>ThemeContext</code></td><td>Dark/light mode toggle</td></tr>
    <tr><td><code>LanguageContext</code></td><td>Internationalization / language switching</td></tr>
</table>

<h3>Page Structure</h3>
<table>
    <tr><th>Route</th><th>Component</th><th>Auth Required</th></tr>
    <tr><td>/</td><td>HomePage</td><td>No</td></tr>
    <tr><td>/rooms</td><td>RoomsPage</td><td>No</td></tr>
    <tr><td>/rooms/:id</td><td>RoomDetailPage</td><td>No</td></tr>
    <tr><td>/booking</td><td>BookingPage</td><td>No</td></tr>
    <tr><td>/booking/confirmation</td><td>BookingConfirmationPage</td><td>No</td></tr>
    <tr><td>/news</td><td>NewsPage</td><td>No</td></tr>
    <tr><td>/news/:slug</td><td>NewsDetailPage</td><td>No</td></tr>
    <tr><td>/login</td><td>LoginPage</td><td>No</td></tr>
    <tr><td>/register</td><td>RegisterPage</td><td>No</td></tr>
    <tr><td>/profile</td><td>ProfilePage</td><td>Yes</td></tr>
    <tr><td>/admin</td><td>AdminDashboard</td><td>Staff</td></tr>
    <tr><td>/admin/rooms</td><td>AdminRooms</td><td>Staff</td></tr>
    <tr><td>/admin/bookings</td><td>AdminBookings</td><td>Staff</td></tr>
    <tr><td>/admin/payments</td><td>AdminPayments</td><td>Staff</td></tr>
    <tr><td>/admin/purchases</td><td>AdminPurchases</td><td>Staff</td></tr>
    <tr><td>/admin/payroll</td><td>AdminPayroll</td><td>Staff</td></tr>
    <tr><td>/admin/reports</td><td>AdminReports</td><td>Staff</td></tr>
    <tr><td>/admin/news</td><td>AdminNews</td><td>Staff</td></tr>
    <tr><td>/admin/videos</td><td>AdminVideos</td><td>Staff</td></tr>
    <tr><td>/admin/users</td><td>AdminUsers</td><td>Admin</td></tr>
    <tr><td>/admin/settings</td><td>AdminSettings</td><td>Admin</td></tr>
</table>

<h3>Layouts</h3>
<ul>
    <li><strong>PublicLayout:</strong> Navbar + Footer (used for all public pages)</li>
    <li><strong>AdminLayout:</strong> Admin sidebar + AdminBar (used for all admin pages)</li>
</ul>

<!-- ==================== CHAPTER 16 ==================== -->
<h1 id="ch16" class="section-break">16. Testing</h1>

<h3>PHPUnit Testing</h3>
<pre><code># Run all tests
composer run test

# Or directly:
php artisan test

# Run specific test file
php artisan test tests/Feature/BookingTest.php

# Run with coverage (requires Xdebug or PCOV)
php artisan test --coverage</code></pre>

<h3>Test Structure</h3>
<p>Tests are located in the <code>tests/</code> directory following standard Laravel structure:</p>
<pre><code>tests/
├── Feature/          # Feature/integration tests
├── Unit/             # Unit tests
└── TestCase.php      # Base test case</code></pre>

<h3>Creating a New Test</h3>
<pre><code># Create a feature test
php artisan make:test RoomManagementTest

# Create a unit test
php artisan make:test PayrollCalculationTest --unit</code></pre>

<!-- ==================== CHAPTER 17 ==================== -->
<h1 id="ch17" class="section-break">17. Deployment Guide</h1>

<h3>Production Checklist</h3>
<ol>
    <li>Set <code>APP_ENV=production</code> and <code>APP_DEBUG=false</code> in .env</li>
    <li>Generate application key: <code>php artisan key:generate</code></li>
    <li>Set strong <code>APP_KEY</code> (done by key:generate)</li>
    <li>Switch to MySQL/PostgreSQL for production (SQLite is not recommended for production)</li>
    <li>Create <code>storage/</code> symbolic link: <code>php artisan storage:link</code></li>
    <li>Cache configuration: <code>php artisan config:cache</code></li>
    <li>Cache routes: <code>php artisan route:cache</code></li>
    <li>Cache views: <code>php artisan view:cache</code></li>
    <li>Build frontend: <code>npm run build</code></li>
    <li>Set up cron for scheduler: <code>* * * * * php /path/to/artisan schedule:run &gt;&gt; /dev/null 2&gt;&amp;1</code></li>
    <li>Set up queue worker: <code>php artisan queue:work --daemon</code></li>
</ol>

<h3>Server Requirements</h3>
<ul>
    <li>PHP 8.2+ with common extensions</li>
    <li>Composer</li>
    <li>Web server: Nginx or Apache</li>
    <li>Database: MySQL 8+ / MariaDB 10+ / PostgreSQL 15+</li>
    <li>Node.js 18+ (for frontend build only, not required in production runtime)</li>
</ul>

<h3>Nginx Configuration (Example)</h3>
<pre><code>server {
    listen 80;
    server_name lodge.example.com;
    root /var/www/lodge-is/backend/public;

    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";

    index index.php;

    charset utf-8;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    error_page 404 /index.php;

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}</code></pre>

<!-- ==================== CHAPTER 18 ==================== -->
<h1 id="ch18" class="section-break">18. Common Development Tasks</h1>

<h3>18.1 Add a New Database Migration</h3>
<pre><code>php artisan make:migration add_amenities_to_rooms_table

-- migration file content:
Schema::table('rooms', function (Blueprint $table) {
    $table->json('amenities')->nullable()->after('description');
});

-- Rollback:
Schema::table('rooms', function (Blueprint $table) {
    $table->dropColumn('amenities');
});

-- Run: php artisan migrate</code></pre>

<h3>18.2 Add a New API Endpoint</h3>
<ol>
    <li>Create controller method</li>
    <li>Add route in <code>routes/api.php</code> with appropriate middleware</li>
    <li>Add validation, business logic, response</li>
</ol>

<pre><code>// In routes/api.php
Route::middleware('auth:sanctum')->group(function () {
    Route::middleware('staff')->group(function () {
        Route::get('/reports/occupancy', [ReportController::class, 'occupancyReport']);
    });
});

// In ReportController
public function occupancyReport(Request $request)
{
    $data = // ... business logic
    return response()->json(['data' => $data]);
}</code></pre>

<h3>18.3 Add a New Role</h3>
<ol>
    <li>Add the role name to both <code>StaffMiddleware</code> and/or <code>AdminMiddleware</code> arrays</li>
    <li>Update validation rule in <code>UserController@store</code> (<code>Rule::in([...])</code>)</li>
    <li>Update frontend role selection components</li>
</ol>

<h3>18.4 Custom Artisan Command</h3>
<pre><code>php artisan make:command GenerateReport

-- In app/Console/Commands/GenerateReport.php
protected $signature = 'report:generate {type}';
protected $description = 'Generate a report';

public function handle()
{
    $this->info('Generating report: ' . $this->argument('type'));
    // ... business logic
}

-- Run: php artisan report:generate bookings</code></pre>

<h3>18.5 Integrate SMS Gateway (Replace File Logging)</h3>
<p>Currently, SMS messages are logged to <code>storage/logs/sms.log</code>. To integrate a real SMS gateway:</p>
<ol>
    <li>Install an SMS package (e.g., <code>composer require africastalking/africastalking</code>)</li>
    <li>Create a service class: <code>app/Services/SMSService.php</code></li>
    <li>Replace <code>file_put_contents()</code> calls with the service</li>
    <li>Update <code>BookingController@updateStatus</code>, <code>BookingController@store</code>, and <code>PaymentController@store</code></li>
</ol>

<h3>18.6 Queue Long-Running Tasks</h3>
<pre><code>php artisan make:job ProcessBulkPayrollImport

-- In handle() method:
public function handle(): void
{
    // Process the import
}

-- Dispatch:
ProcessBulkPayrollImport::dispatch($filePath);

-- Run queue worker: php artisan queue:work</code></pre>

<h3>18.7 Useful Artisan Commands</h3>
<table>
    <tr><th>Command</th><th>Description</th></tr>
    <tr><td><code>php artisan serve</code></td><td>Start dev server on port 8000</td></tr>
    <tr><td><code>php artisan make:model ModelName -m</code></td><td>Create model with migration</td></tr>
    <tr><td><code>php artisan make:controller NameController --resource</code></td><td>Create resource controller</td></tr>
    <tr><td><code>php artisan make:middleware NameMiddleware</code></td><td>Create middleware</td></tr>
    <tr><td><code>php artisan route:list</code></td><td>List all registered routes</td></tr>
    <tr><td><code>php artisan tinker</code></td><td>Interactive REPL</td></tr>
    <tr><td><code>php artisan queue:table</code></td><td>Create queue jobs table migration</td></tr>
    <tr><td><code>php artisan storage:link</code></td><td>Create public storage symlink</td></tr>
    <tr><td><code>php artisan cache:clear</code></td><td>Clear all cache</td></tr>
    <tr><td><code>php artisan config:clear</code></td><td>Clear config cache</td></tr>
    <tr><td><code>php artisan migrate:fresh --seed</code></td><td>Drop all tables, re-migrate, seed</td></tr>
    <tr><td><code>php artisan db:seed --class=AdminUserSeeder</code></td><td>Run specific seeder</td></tr>
</table>

<!-- ==================== FOOTER ==================== -->
<div style="text-align: center; margin-top: 50px; padding-top: 20px; border-top: 2px solid #1e3a5f; color: #718096; font-size: 10pt;">
    <strong>Mango Executive Lodge</strong> — Admin Development Manual v1.0<br>
    Built with Laravel 12 + React 19<br>
    Generated: {{ date('F d, Y') }}
</div>

</body>
</html>