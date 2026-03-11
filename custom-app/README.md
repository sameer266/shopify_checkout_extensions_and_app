# Custom App — Shopify Embedded Application

---

## 1. Project Overview

**Custom App** is a fully embedded Shopify application built with the Shopify CLI scaffold. It runs inside the Shopify Admin as an iframe and provides merchants with a centralized dashboard to view and manage their store data. The app communicates with Shopify's REST and GraphQL Admin APIs through a secure Express.js backend, and presents a polished React + Polaris frontend.

**Core capabilities include:**

- **Dashboard** — Displays store name, total product count, total order count, live collections table, and a Chart.js bar chart visualizing store metrics.
- **Products Page** — Lists all products with their IDs, titles, and prices fetched from Shopify REST API.
- **Orders Page** — Lists all orders with IDs, names, and total prices fetched from Shopify REST API.
- **Customers Page** — Lists all customers with IDs, full names, and email addresses.
- **Checkout Settings (SaveDropDown)** — Allows merchants to configure dropdown options that are saved as Shopify metafields and consumed by the companion `custom-checkout-extensions` checkout extensions.
- **Theme Extension** — A Newsletter Signup block (`custom-extension`) that merchants can add to any section of their storefront via the theme editor.

---

## 2. Code Flow Explanation

### Top-Level Structure

```
custom-app/
├── shopify.app.toml                  # Primary app config (production)
├── shopify.app.custom-app.toml       # Alternate/dev environment config
├── package.json                      # Root workspace manifest
├── Dockerfile                        # Docker support for production
├── extensions/
│   └── custom-extension/             # Shopify Theme Extension
│       ├── blocks/app-form.liquid    # Newsletter signup block
│       ├── assets/                   # Extension icons/assets
│       ├── snippets/                 # Liquid snippets
│       ├── locales/                  # Translation files
│       └── shopify.extension.toml   # Extension configuration
└── web/
    ├── index.js                      # Express backend entry point
    ├── shopify.js                    # Shopify API + session configuration
    ├── product-creator.js            # Helper to create sample products
    ├── privacy.js                    # GDPR webhook handlers
    ├── shopify.web.toml              # Web component config for Shopify CLI
    ├── database.sqlite               # SQLite session storage
    └── frontend/
        ├── App.jsx                   # Root React component
        ├── Routes.jsx                # File-based routing engine
        ├── index.jsx                 # React DOM entry point
        ├── index.html                # HTML shell (Vite)
        ├── vite.config.js            # Vite bundler config
        ├── components/
        │   ├── index.js              # Component barrel export
        │   ├── TopBar.jsx            # Fixed top navigation bar
        │   ├── SideBar.jsx           # Fixed left navigation sidebar
        │   ├── Orders.jsx            # Orders component
        │   ├── SaveDropDown.jsx      # Metafield-backed settings form
        │   └── providers/            # Polaris + React Query providers
        ├── pages/
        │   ├── index.jsx             # Dashboard (Home)
        │   ├── Products.jsx          # Products list page
        │   ├── Orders.jsx            # Orders list page
        │   ├── Customers.jsx         # Customers list page
        │   ├── ExitIframe.jsx        # Handles iframe exit redirect
        │   └── NotFound.jsx          # 404 fallback
        └── utils/                    # Shared utilities
```

### How the Code Works — Step by Step

**Step 1 — App Initialization (`web/shopify.js`)**
The `shopifyApp()` factory is called with the API version, REST resource bindings, auth paths, webhook path, and an SQLite session storage adapter. This creates a configured middleware object (`shopify`) that is exported and used throughout the backend.

**Step 2 — Backend Server (`web/index.js`)**
Express is initialized. Three standard Shopify middleware routes are mounted first: the OAuth begin path, the OAuth callback path (which redirects to the app root on success), and the webhook POST handler (which invokes GDPR privacy handlers). All routes under `/api/*` are protected by `shopify.validateAuthenticatedSession()`, which checks that a valid session exists for the incoming merchant.

**Step 3 — API Routes**
The following REST/GraphQL endpoints are registered:

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/store/info` | Fetches shop name and sales via REST |
| GET | `/api/products/count` | GraphQL `productsCount` query |
| GET | `/api/orders/count` | GraphQL `orders.totalCount` query |
| GET | `/api/collections` | GraphQL — first 20 collections |
| GET | `/api/products` | REST — up to 50 products |
| GET | `/api/orders` | REST — up to 50 orders (any status) |
| GET | `/api/customers` | REST — up to 50 customers |
| POST | `/api/products` | Creates sample products via `productCreator` |
| POST | `/api/save-options` | Saves dropdown options to a shop metafield |
| GET | `/api/get-options` | Reads `my_app_settings/dropdown_options` metafield |

**Step 4 — Frontend Boot (`frontend/index.jsx → App.jsx`)**
React mounts into the HTML shell. `App.jsx` wraps everything in `PolarisProvider` (Shopify's design system), `BrowserRouter`, and `QueryProvider` (React Query). `TopBar` and `SideBar` are rendered as fixed UI chrome, and `Routes` renders the active page inside a left-offset content area.

**Step 5 — File-Based Routing (`Routes.jsx`)**
`import.meta.glob` discovers all JSX files inside `/pages/`. Their file paths are transformed into URL paths (e.g., `./pages/Products.jsx` → `/products`). React Router `<Route>` entries are created dynamically. Any unmatched URL falls back to `NotFound`.

**Step 6 — Pages Fetch Data**
Each page calls the corresponding `/api/...` endpoint on mount via `useEffect`. Data is mapped into arrays compatible with Polaris `<DataTable>` rows and rendered.

**Step 7 — SaveDropDown / Metafield Bridge**
`SaveDropDown.jsx` loads existing options from `/api/get-options` on mount and populates a multiline text field. On save, it POSTs the newline-separated options string to `/api/save-options`, which writes a `multi_line_text_field` metafield at `my_app_settings/dropdown_options`. This metafield is later read by the `checkout-ui-dropdown` extension inside `custom-checkout-extensions`.

---

## 3. TOML File Details

### `shopify.app.toml` (Primary / Production Config)

```toml
client_id = "4e64ae7bdc3d6670a0310c632d3ab947"
```
The unique identifier for this app registration in the Shopify Partner Dashboard. Used during OAuth and API calls to identify the app.

```toml
name = "custom-app"
```
The display name of the app as it appears in the Shopify Admin and Partner Dashboard.

```toml
application_url = "https://example.com"
```
The root URL where the app is hosted. Shopify redirects merchants here after installation. Must be updated to the real deployment URL before going live.

```toml
embedded = true
```
Tells Shopify to load the app inside an Admin iframe using Shopify App Bridge, enabling embedded app features such as session tokens and context-aware navigation.

```toml
[webhooks]
api_version = "2026-04"
```
Declares the Shopify API version that webhook payloads will be formatted against. Using `2026-04` ensures compatibility with the latest API schema.

```toml
[access_scopes]
scopes = "write_products,read_products,read_orders,read_customers"
```
The OAuth permission scopes requested when a merchant installs the app:
- `write_products` — create/update/delete products
- `read_products` — read product data
- `read_orders` — read order data
- `read_customers` — read customer records

```toml
[auth]
redirect_urls = [ "https://example.com/api/auth" ]
```
The OAuth callback URL Shopify will redirect to after the merchant approves installation. Must match the `callbackPath` in `shopify.js`.

```toml
[build]
automatically_update_urls_on_dev = true
```
When running `shopify app dev`, the CLI automatically updates `application_url` and `redirect_urls` to the active tunnel URL, removing the need for manual updates during local development.

### `shopify.app.custom-app.toml` (Alternate Environment Config)

Mirrors the primary TOML but uses a different `client_id` (`43741b429cbbcfc320fccdd891086c11`) and a reduced scope of only `write_products`. Used when switching environments via `shopify app env use` — for example, pointing at a separate development app registration in the Partner Dashboard.

### `extensions/custom-extension/shopify.extension.toml`

```toml
name = "Newsletter Signup"
```
Human-readable name shown in the theme editor and Partner Dashboard.

```toml
type = "theme"
```
Declares this as a **Theme App Extension**, which allows it to inject Liquid blocks directly into a merchant's storefront theme.

```toml
uid = "newsletter-signup-block"
```
A stable unique identifier for this extension. Used by Shopify to track the extension across deploys.

```toml
icon = "assets/newsletter-icon.png"
```
The icon displayed in the theme editor block picker when merchants browse available blocks.

---

## 4. Metadata

| Field | Value |
|-------|-------|
| App Name | custom-app |
| Version | 1.0.0 |
| Author | Lenovo |
| License | UNLICENSED (private) |
| Client ID (primary) | `4e64ae7bdc3d6670a0310c632d3ab947` |
| Client ID (alternate env) | `43741b429cbbcfc320fccdd891086c11` |
| API Version (webhooks) | 2026-04 |
| OAuth Scopes | `write_products`, `read_products`, `read_orders`, `read_customers` |
| Session Storage | SQLite (`web/database.sqlite`) |
| Backend Port | 3000 (default) |
| Frontend Build Tool | Vite |
| UI Framework | React + Shopify Polaris |

---

## 5. Integration and Flow

### OAuth / Installation Flow

1. Merchant visits the app install URL.
2. Shopify redirects to `/api/auth`, triggering `shopify.auth.begin()`.
3. The merchant approves permissions on Shopify's OAuth screen.
4. Shopify redirects to `/api/auth/callback`.
5. `shopify.auth.callback()` exchanges the code for an access token and stores the session in SQLite.
6. The merchant is redirected to the app root, now served inside the Shopify Admin iframe.

### Request Authentication

Every `/api/*` request passes through `shopify.validateAuthenticatedSession()`. This middleware verifies the session token (App Bridge session token in embedded mode) and attaches the active session to `res.locals.shopify.session`, which is then passed to all API client calls.

### Metafield Bridge to Checkout Extensions

```
Merchant edits SaveDropDown in App Dashboard
       ↓
POST /api/save-options
       ↓
Shopify REST API writes shop metafield:
  namespace: "my_app_settings"
  key: "dropdown_options"
  type: "multi_line_text_field"
  value: "Option A\nOption B\nOption C"
       ↓
checkout-ui-dropdown extension (in custom-checkout-extensions)
reads this metafield via useAppMetafields() at checkout time
       ↓
Renders dynamic select options for the customer
       ↓
Customer's selection saved as cart metafield "custom/location_option"
```

### Webhook Flow

GDPR-required webhooks (`customers/data_request`, `customers/redact`, `shop/redact`) are handled in `privacy.js` and registered at `/api/webhooks`. The Shopify CLI registers these automatically based on `shopify.app.toml`.

---

## 6. Features and Screens

### Dashboard (`pages/index.jsx`)
- **Store Name card** — Shows the connected Shopify store name.
- **Total Products card** — Live count fetched via GraphQL `productsCount`.
- **Total Orders card** — Live count fetched via GraphQL `orders.totalCount`.
- **Bar Chart** — Visual comparison of products, orders, and total sales using Chart.js with blue, red, and cyan bars.
- **Collections DataTable** — Lists the first 20 collections (ID, Title, Handle).
- **Checkout Settings (SaveDropDown)** — Embedded multiline text field for configuring checkout dropdown options, persisted as a metafield and consumed by `checkout-ui-dropdown`.

### Products (`pages/Products.jsx`)
Polaris `DataTable` showing all products: ID, Title, and the first variant's price. Data fetched from REST `/api/products` (up to 50 products).

### Orders (`pages/Orders.jsx`)
Polaris `DataTable` showing all orders: ID, Order Name, and Total Price. Data fetched from REST `/api/orders` (up to 50 orders, any status).

### Customers (`pages/Customers.jsx`)
Polaris `DataTable` showing all customers: ID, Full Name, and Email. Data fetched from REST `/api/customers` (up to 50 customers).

### TopBar (`components/TopBar.jsx`)
Fixed black header bar (z-index: 1000) at the top of the screen. Displays the store name fetched live from `/api/store/info`. Shows a login prompt if the session is unauthenticated (401 response).

### SideBar (`components/SideBar.jsx`)
Fixed left sidebar (200px wide, top: 50px) with icon-based navigation using Material UI icons:
- 🏠 Home → `/`
- 🏪 Products → `/products`
- 🛒 Orders → `/orders`
- 👥 Customers → `/customers`

Uses React Router `NavLink` with active-state styling. The main content area is offset with `marginLeft: 220px`.

### Theme Extension — Newsletter Signup (`extensions/custom-extension`)
A Liquid block merchants add to any theme section via the Shopify Theme Editor:
- A configurable heading (schema setting: "Form Heading", default: "Subscribe to our Newsletter")
- An email input field with focus styling
- A black subscribe button with hover animation (lift effect)
- A JavaScript success message shown for 3 seconds after submission
- Fully responsive layout with a mobile breakpoint at 480px
- Implemented as a single `blocks/app-form.liquid` file with embedded CSS and JavaScript

---

## 7. Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- [Shopify CLI](https://shopify.dev/docs/apps/tools/cli): `npm install -g @shopify/cli`
- A Shopify Partner account and a development store
- An app created in the Partner Dashboard (Client ID ready)

### Installation

```bash
# Navigate to the app folder
cd shopify_app/custom-app

# Install all workspace dependencies (root + web + frontend)
npm install
```

### Configuration

1. Open `shopify.app.toml`.
2. Confirm `client_id` matches the app registered in your Partner Dashboard.
3. The `application_url` and `redirect_urls` will be auto-updated during local dev.

### Running Locally

```bash
npm run dev
# or:
shopify app dev
```

The CLI will:
- Start a local tunnel (Cloudflare or ngrok)
- Update the TOML URLs to the tunnel address
- Start the Express backend on port 3000
- Start the Vite frontend dev server
- Open a browser prompt to install the app on your development store

### Building for Production

```bash
npm run build
# or:
shopify app build
```

### Deploying Extensions and Config

```bash
npm run deploy
# or:
shopify app deploy
```

Pushes the app configuration and all extensions to Shopify.

### Viewing App Info

```bash
npm run info
# or:
shopify app info
```

### Running the Theme Extension Locally

The `custom-extension` theme extension is included in the `extensions/` workspace. It is automatically picked up by `shopify app dev` and can be previewed in the Theme Editor of your development store by navigating to **Online Store → Themes → Customize**, then adding the "Newsletter Signup" block to any section.

### Connecting to `custom-checkout-extensions`

To power the checkout dropdown with dynamic options:

1. Ensure both `custom-app` and `custom-checkout-extensions` are installed on the same development store.
2. Open the `custom-app` dashboard → go to the **Checkout Settings** section.
3. Enter location/preference options (one per line) and click **Update & Save**.
4. These options will appear in the `checkout-ui-dropdown` extension during checkout.

### Environment Variables

Set automatically by the Shopify CLI during `shopify app dev`. For production, set them manually:

| Variable | Description |
|----------|-------------|
| `SHOPIFY_API_KEY` | Your app's client ID |
| `SHOPIFY_API_SECRET` | Your app's client secret |
| `BACKEND_PORT` | Port for the Express server (default: 3000) |
| `NODE_ENV` | `development` or `production` |
