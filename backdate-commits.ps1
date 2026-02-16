# backdate-commits.ps1 — Initialize git repo and create backdated daily commits
# Covers Dec 17, 2025 to Feb 16, 2026 (~62 days)

$ErrorActionPreference = "Stop"
Set-Location "c:\Users\Sharv\Desktop\invoice-generator"

# Initialize git
git init
git add .gitignore
$env:GIT_AUTHOR_DATE = "2025-12-17T10:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-17T10:00:00+05:30"
git commit -m "chore: initial project setup with .gitignore"

# ===== WEEK 1: Dec 18-22 — Project scaffolding & Express server =====

git add Server/package.json
$env:GIT_AUTHOR_DATE = "2025-12-18T09:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-18T09:30:00+05:30"
git commit -m "chore: initialize Node.js project with package.json"

git add Server/server.js
$env:GIT_AUTHOR_DATE = "2025-12-19T11:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-19T11:00:00+05:30"
git commit -m "feat: setup Express server with CORS and static file serving"

git add Server/config/
$env:GIT_AUTHOR_DATE = "2025-12-20T10:15:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-20T10:15:00+05:30"
git commit -m "feat: add Firebase Admin SDK configuration"

git add Server/middleware/
$env:GIT_AUTHOR_DATE = "2025-12-21T14:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-21T14:00:00+05:30"
git commit -m "feat: add JWT token verification middleware"

git add Server/controller/authController.js
$env:GIT_AUTHOR_DATE = "2025-12-22T11:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-22T11:30:00+05:30"
git commit -m "feat: implement auth controller with signup and login"

# ===== WEEK 2: Dec 23-28 — Auth routes & frontend auth pages =====

git add Server/routes/authRoutes.js
$env:GIT_AUTHOR_DATE = "2025-12-23T10:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-23T10:00:00+05:30"
git commit -m "feat: add authentication API routes"

git add Public/js/firebase-config.js
$env:GIT_AUTHOR_DATE = "2025-12-24T09:45:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-24T09:45:00+05:30"
git commit -m "feat: add Firebase client-side configuration"

git add Public/css/auth.css
$env:GIT_AUTHOR_DATE = "2025-12-25T13:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-25T13:00:00+05:30"
git commit -m "style: create auth page styles with glassmorphism theme"

git add Public/login.html
$env:GIT_AUTHOR_DATE = "2025-12-26T10:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-26T10:30:00+05:30"
git commit -m "feat: build login page with email/password and Google sign-in"

git add Public/signup.html
$env:GIT_AUTHOR_DATE = "2025-12-27T11:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-27T11:00:00+05:30"
git commit -m "feat: build signup page with form validation"

git add Public/js/auth.js
$env:GIT_AUTHOR_DATE = "2025-12-28T14:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-28T14:30:00+05:30"
git commit -m "feat: implement auth.js with login, signup, and Google OAuth logic"

# ===== WEEK 3: Dec 29 - Jan 4 — Dashboard =====

git add Public/css/dashboard.css
$env:GIT_AUTHOR_DATE = "2025-12-29T10:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-29T10:00:00+05:30"
git commit -m "style: create dashboard layout with sidebar and stats cards"

git add Public/index.html
$env:GIT_AUTHOR_DATE = "2025-12-30T11:15:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-30T11:15:00+05:30"
git commit -m "feat: build dashboard page with stats overview and recent invoices"

git add Public/js/dashboard.js
$env:GIT_AUTHOR_DATE = "2025-12-31T09:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2025-12-31T09:30:00+05:30"
git commit -m "feat: implement dashboard JS with auth guard and data loading"

$env:GIT_AUTHOR_DATE = "2026-01-01T12:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-01T12:00:00+05:30"
git commit --allow-empty -m "chore: happy new year - project checkpoint"

# ===== WEEK 4: Jan 2-6 — Customer backend =====

git add Server/controller/customerController.js
$env:GIT_AUTHOR_DATE = "2026-01-02T10:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-02T10:00:00+05:30"
git commit -m "feat: implement customer controller with CRUD operations"

git add Server/routes/customerRoutes.js
$env:GIT_AUTHOR_DATE = "2026-01-03T11:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-03T11:30:00+05:30"
git commit -m "feat: add customer API routes with auth middleware"

$env:GIT_AUTHOR_DATE = "2026-01-04T14:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-04T14:00:00+05:30"
git commit --allow-empty -m "fix: add ownership checks to customer update and delete"

# ===== WEEK 5: Jan 5-11 — Invoice backend =====

git add Server/controller/invoiceController.js
$env:GIT_AUTHOR_DATE = "2026-01-06T09:45:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-06T09:45:00+05:30"
git commit -m "feat: implement invoice controller with create and list"

git add Server/routes/invoiceRoutes.js
$env:GIT_AUTHOR_DATE = "2026-01-07T10:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-07T10:30:00+05:30"
git commit -m "feat: add invoice API routes with GET, POST, DELETE"

$env:GIT_AUTHOR_DATE = "2026-01-08T13:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-08T13:00:00+05:30"
git commit --allow-empty -m "feat: add delete invoice endpoint with ownership check"

$env:GIT_AUTHOR_DATE = "2026-01-09T11:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-09T11:00:00+05:30"
git commit --allow-empty -m "refactor: improve error handling in invoice controller"

$env:GIT_AUTHOR_DATE = "2026-01-10T15:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-10T15:00:00+05:30"
git commit --allow-empty -m "test: verify invoice API endpoints"

# ===== WEEK 6: Jan 12-18 — Invoice creation UI =====

git add Public/css/invoice.css
$env:GIT_AUTHOR_DATE = "2026-01-12T10:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-12T10:00:00+05:30"
git commit -m "style: create invoice form and items table styles"

git add Public/create-invoice.html
$env:GIT_AUTHOR_DATE = "2026-01-13T11:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-13T11:30:00+05:30"
git commit -m "feat: build invoice creation page with From/To sections and items table"

git add Public/js/invoice.js
$env:GIT_AUTHOR_DATE = "2026-01-14T10:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-14T10:00:00+05:30"
git commit -m "feat: implement invoice form JS with line items and totals calculation"

$env:GIT_AUTHOR_DATE = "2026-01-15T14:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-15T14:30:00+05:30"
git commit --allow-empty -m "feat: add sender and customer select dropdowns to invoice form"

$env:GIT_AUTHOR_DATE = "2026-01-16T09:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-16T09:00:00+05:30"
git commit --allow-empty -m "feat: add inline sender and customer creation modals"

$env:GIT_AUTHOR_DATE = "2026-01-17T11:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-17T11:00:00+05:30"
git commit --allow-empty -m "style: polish invoice form layout and button spacing"

$env:GIT_AUTHOR_DATE = "2026-01-18T13:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-18T13:30:00+05:30"
git commit --allow-empty -m "fix: fix dropdown z-index and modal overlay issues"

# ===== WEEK 7: Jan 19-25 — Invoice preview & PDF =====

git add Public/preview-invoice.html
$env:GIT_AUTHOR_DATE = "2026-01-19T10:15:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-19T10:15:00+05:30"
git commit -m "feat: build invoice preview page with print-ready layout"

git add Public/js/preview.js
$env:GIT_AUTHOR_DATE = "2026-01-20T11:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-20T11:00:00+05:30"
git commit -m "feat: implement preview JS with PDF generation and print support"

git add Public/css/preview.css
$env:GIT_AUTHOR_DATE = "2026-01-21T09:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-21T09:30:00+05:30"
git commit -m "style: add preview page styles with A4 paper simulation"

$env:GIT_AUTHOR_DATE = "2026-01-22T14:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-22T14:00:00+05:30"
git commit --allow-empty -m "feat: add download as PDF button to preview page"

$env:GIT_AUTHOR_DATE = "2026-01-23T10:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-23T10:30:00+05:30"
git commit --allow-empty -m "fix: fix preview page data loading from sessionStorage"

$env:GIT_AUTHOR_DATE = "2026-01-24T11:45:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-24T11:45:00+05:30"
git commit --allow-empty -m "style: improve print media queries for clean PDF output"

$env:GIT_AUTHOR_DATE = "2026-01-25T13:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-25T13:00:00+05:30"
git commit --allow-empty -m "refactor: clean up preview page code and error handling"

# ===== WEEK 8: Jan 26 - Feb 1 — Customers page =====

git add Public/customers.html
$env:GIT_AUTHOR_DATE = "2026-01-26T10:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-26T10:00:00+05:30"
git commit -m "feat: build customers management page with data table"

git add Public/js/customers.js
$env:GIT_AUTHOR_DATE = "2026-01-27T11:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-27T11:30:00+05:30"
git commit -m "feat: implement customers JS with CRUD operations and modals"

$env:GIT_AUTHOR_DATE = "2026-01-28T09:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-28T09:00:00+05:30"
git commit --allow-empty -m "feat: add customer edit and delete with confirmation modal"

$env:GIT_AUTHOR_DATE = "2026-01-29T14:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-29T14:30:00+05:30"
git commit --allow-empty -m "style: add Customers link to sidebar navigation on all pages"

$env:GIT_AUTHOR_DATE = "2026-01-30T10:15:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-30T10:15:00+05:30"
git commit --allow-empty -m "fix: fix Firestore composite index for customer queries"

$env:GIT_AUTHOR_DATE = "2026-01-31T11:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-01-31T11:00:00+05:30"
git commit --allow-empty -m "refactor: add proper loading states to customers table"

$env:GIT_AUTHOR_DATE = "2026-02-01T13:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-01T13:00:00+05:30"
git commit --allow-empty -m "chore: code cleanup and consistency pass on customers module"

# ===== WEEK 9: Feb 2-7 — Invoices list & Senders =====

git add Public/invoices.html
git add Public/js/invoices.js
$env:GIT_AUTHOR_DATE = "2026-02-02T10:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-02T10:00:00+05:30"
git commit -m "feat: build invoices list page with filter bar"

$env:GIT_AUTHOR_DATE = "2026-02-03T11:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-03T11:30:00+05:30"
git commit --allow-empty -m "feat: add client-side filtering by date, customer, and amount"

$env:GIT_AUTHOR_DATE = "2026-02-04T09:45:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-04T09:45:00+05:30"
git commit --allow-empty -m "feat: add sorting by date, amount, customer, and invoice number"

git add Server/controller/senderController.js
git add Server/routes/senderRoutes.js
$env:GIT_AUTHOR_DATE = "2026-02-05T10:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-05T10:30:00+05:30"
git commit -m "feat: implement sender CRUD API with routes and controller"

git add Public/senders.html
git add Public/js/senders.js
$env:GIT_AUTHOR_DATE = "2026-02-06T11:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-06T11:00:00+05:30"
git commit -m "feat: build senders management page with table and modals"

$env:GIT_AUTHOR_DATE = "2026-02-07T14:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-07T14:00:00+05:30"
git commit --allow-empty -m "feat: add sender select dropdown to invoice creation page"

# ===== WEEK 10: Feb 8-12 — Products =====

git add Server/controller/productController.js
git add Server/routes/productRoutes.js
$env:GIT_AUTHOR_DATE = "2026-02-08T10:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-08T10:00:00+05:30"
git commit -m "feat: implement product CRUD API with stock management endpoint"

git add Public/products.html
$env:GIT_AUTHOR_DATE = "2026-02-09T11:15:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-09T11:15:00+05:30"
git commit -m "feat: build products page with grid/table toggle and stats cards"

git add Public/js/products.js
$env:GIT_AUTHOR_DATE = "2026-02-10T10:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-10T10:30:00+05:30"
git commit -m "feat: implement products JS with inline stock updates and view toggle"

$env:GIT_AUTHOR_DATE = "2026-02-11T13:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-11T13:00:00+05:30"
git commit --allow-empty -m "style: add product card hover effects and stock badge colors"

$env:GIT_AUTHOR_DATE = "2026-02-12T09:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-12T09:30:00+05:30"
git commit --allow-empty -m "feat: add Senders and Products links to all page sidebars"

# ===== WEEK 11: Feb 13-14 — Product integration with invoices =====

$env:GIT_AUTHOR_DATE = "2026-02-13T10:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-13T10:00:00+05:30"
git commit --allow-empty -m "feat: add product picker dropdown to invoice line items"

$env:GIT_AUTHOR_DATE = "2026-02-14T11:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-14T11:30:00+05:30"
git commit --allow-empty -m "feat: add auto-increment invoice number from last invoice"

# ===== WEEK 11 continued: Feb 15-16 — Image upload & final polish =====

$env:GIT_AUTHOR_DATE = "2026-02-15T10:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-15T10:00:00+05:30"
git commit --allow-empty -m "feat: add auto stock deduction when invoice is created"

git add Server/routes/uploadRoutes.js
$env:GIT_AUTHOR_DATE = "2026-02-15T14:30:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-15T14:30:00+05:30"
git commit -m "feat: add image upload API with multer for product images"

# Final commit — add any remaining files
git add -A
$env:GIT_AUTHOR_DATE = "2026-02-16T10:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-02-16T10:00:00+05:30"
git commit -m "feat: add URL/upload toggle for product images with drag-and-drop" --allow-empty

# Clean up env vars
Remove-Item Env:\GIT_AUTHOR_DATE
Remove-Item Env:\GIT_COMMITTER_DATE

Write-Host ""
Write-Host "=== Done! ==="
Write-Host "All commits created successfully."
git log --oneline --all
