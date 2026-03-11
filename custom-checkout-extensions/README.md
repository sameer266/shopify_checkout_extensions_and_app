# Custom Checkout Extensions — Shopify Checkout UI Extensions

---

## 1. Project Overview

**Custom Checkout Extensions** is a standalone Shopify app project that hosts three Checkout UI Extensions. These extensions inject custom UI components directly into the Shopify checkout flow — without modifying any theme code — using Shopify's UI Extensions framework with Preact rendering.

The three extensions address distinct merchant and customer needs:

| Extension | Folder | Purpose |
|-----------|--------|---------|
| Delivery Instruction | `checkout-ui` | Conditional delivery note field with checkout-blocking validation |
| Location Dropdown | `checkout-ui-dropdown` | Dynamic location selector, options configured by merchant via admin app |
| Customer Note | `checkout-ui-note` | Free-text order note field writing to the cart's built-in note |

Together, these extensions create a fully configurable, data-driven checkout experience that integrates with the `custom-app` admin application via Shopify metafields.

---

## 2. Code Flow Explanation

### Top-Level Structure

```
custom-checkout-extensions/
├── shopify.app.toml                        # Primary app config (production)
├── shopify.app.custom-checkout.toml        # Alternate/dev environment config
├── package.json                            # Root workspace manifest
├── .graphqlrc.js                           # GraphQL schema config for IDE support
└── extensions/
    ├── checkout-ui/                        # Delivery instruction extension
    │   ├── src/Checkout.jsx               # Preact component
    │   ├── shopify.extension.toml         # Extension config
    │   ├── locales/                       # i18n files
    │   ├── dist/                          # Built output
    │   ├── shopify.d.ts                   # Type declarations
    │   └── tsconfig.json
    │
    ├── checkout-ui-dropdown/               # Location dropdown extension
    │   ├── src/Checkout.jsx
    │   ├── shopify.extension.toml
    │   ├── locales/
    │   ├── dist/
    │   ├── shopify.d.ts
    │   └── tsconfig.json
    │
    └── checkout-ui-note/                   # Customer note extension
        ├── src/Checkout.jsx
        ├── shopify.extension.toml
        ├── locales/
        ├── dist/
        ├── shopify.d.ts
        └── tsconfig.json
```

### Common Extension Boot Pattern

All three extensions follow the same initialization pattern:

```jsx
export default function () {
  render(<Extension />, document.body);
}
```

The default export calls `render()` from Preact, mounting the `Extension` component into the sandboxed DOM provided by the checkout runtime. Shopify's checkout UI components (`<s-stack>`, `<s-text-field>`, `<s-select>`, etc.) are web components resolved by the runtime — not imported from npm.

---

### Extension 1: `checkout-ui` — Delivery Instructions

**File:** `extensions/checkout-ui/src/Checkout.jsx`

Hooks used: `useAttributeValues`, `useApplyAttributeChange`, `useBuyerJourneyIntercept`

**Flow:**
1. Reads any previously saved `delivery_note` cart attribute to pre-fill the field.
2. Renders a checkbox — unchecked by default.
3. When the checkbox is checked, a delivery instructions text field appears.
4. Every keystroke calls `applyAttributeChange` to sync the `delivery_note` cart attribute in real time.
5. `useBuyerJourneyIntercept` fires on each checkout step transition. If the checkbox is checked but the note is empty, checkout is blocked with a targeted error on the field.
6. Unchecking the checkbox clears the attribute and the error.

**Data written:** Cart attribute `delivery_note` → Order attribute

---

### Extension 2: `checkout-ui-dropdown` — Location Preference

**File:** `extensions/checkout-ui-dropdown/src/Checkout.jsx`

Hooks used: `useAppMetafields`, `useApplyMetafieldsChange`, `useInstructions`

**Flow:**
1. `useAppMetafields()` loads two pre-declared metafields: `my_app_settings/dropdown_options` (the merchant's configured option list) and `custom/location_option` (the customer's previous selection).
2. The options string is split by `\n` into an array.
3. `useInstructions()` checks if the checkout supports cart metafields — if not, the extension renders nothing.
4. A `<s-banner>` with a `<s-select>` dropdown is rendered, populated with the parsed options.
5. When the customer selects an option, `applyMetafieldsChange` writes `custom/location_option` to the cart.
6. Ref guards (`isSaving`, `userHasSelected`) prevent race conditions.

**Data written:** Cart metafield `custom/location_option` → Order metafield

---

### Extension 3: `checkout-ui-note` — Customer Note

**File:** `extensions/checkout-ui-note/src/Checkout.jsx`

Hook used: `useApplyNoteChange`

**Flow:**
1. Renders a 10-row multiline `<s-text-field>` with a note icon.
2. Every change calls `applyNoteChange({ type: "updateNote", note: val })`, writing to the cart's built-in order note in real time.
3. No validation, no blocking, no metafields — purely a note writer.

**Data written:** Cart order note → Order note

---

## 3. TOML File Details

### `shopify.app.toml` (Primary / Production Config)

```toml
client_id = "1080f3061a7860fc84c804bad5c3e16a"
```
Unique identifier for this app in the Shopify Partner Dashboard. Used during OAuth and extension deployment.

```toml
name = "custom-checkout"
```
App display name in Shopify Admin and the Partner Dashboard.

```toml
application_url = "https://shopify.dev/apps/default-app-home"
```
Root URL of the app host. Uses the Shopify dev placeholder by default — update to the real hosted URL for production.

```toml
embedded = true
```
Loads the app inside the Shopify Admin iframe via App Bridge.

```toml
[build]
automatically_update_urls_on_dev = true
```
During `shopify app dev`, the CLI replaces `application_url` and `redirect_urls` with the active tunnel URL automatically.

```toml
[webhooks]
api_version = "2026-04"
```
Pins webhook payload format to the 2026-04 API version.

```toml
[access_scopes]
scopes = ""
```
No admin API scopes are needed — these extensions interact only with checkout-time data via the UI Extensions API, not the Admin REST/GraphQL API.

```toml
[auth]
redirect_urls = [ "https://shopify.dev/apps/default-app-home/api/auth" ]
```
OAuth callback URL, updated automatically by the CLI during development.

### `shopify.app.custom-checkout.toml` (Alternate Environment)

Uses a different `client_id` (`e99ea1da2c4f3550d8623bc81165ec1f`) for a separate app registration in the Partner Dashboard, enabling staging/production environment isolation. All other values are identical to the primary TOML.

---

### Extension TOML Summary

| TOML Setting | checkout-ui | checkout-ui-dropdown | checkout-ui-note |
|-------------|-------------|---------------------|-----------------|
| `target` | `purchase.checkout.block.render` | `purchase.checkout.block.render` | `purchase.checkout.reductions.render-after` |
| `block_progress` | ✅ true | ❌ not set | ❌ not set |
| `api_access` | ✅ true | ✅ true | ✅ true |
| Metafields declared | `$app/delivery_instructions` | `custom/location_option`, `my_app_settings/dropdown_options` | `$app/requestedFreeGift` |

See each extension's own `README.md` for a full line-by-line TOML breakdown.

---

## 4. Metadata

| Field | Value |
|-------|-------|
| App Name | custom-checkout |
| Version | 1.0.0 |
| Author | Lenovo |
| License | UNLICENSED (private) |
| Client ID (primary) | `1080f3061a7860fc84c804bad5c3e16a` |
| Client ID (alternate env) | `e99ea1da2c4f3550d8623bc81165ec1f` |
| API Version (webhooks) | 2026-04 |
| Extensions API Version | 2026-01 |
| OAuth Scopes | *(none required)* |
| UI Framework | Preact (via `@shopify/ui-extensions`) |
| Extension Type | `ui_extension` (Checkout UI) |
| Extensions Count | 3 |

### Extension Identifiers

| Extension | Handle | UID |
|-----------|--------|-----|
| delivery-instruction | `delivery-instruction` | `1bd96bdd-81fd-83d9-e619-6765c38cd410f91cb1c0` |
| checkout-ui-dropdown | `checkout-ui-dropdown` | `8e92dc54-3515-4223-2433-c56b7346591dcecc72cc` |
| checkout-ui-note | `checkout-ui-note` | `db5ec7ec-76b9-6b8a-4c21-bfff7d0624092c77011c` |

---

## 5. Integration and Flow

### Cross-App Metafield Bridge (Dropdown Extension)

The `checkout-ui-dropdown` extension is tightly coupled to the `custom-app` admin application through Shopify shop metafields:

```
custom-app Admin Dashboard
  └── Merchant configures options in SaveDropDown
       └── POST /api/save-options
            └── Writes shop metafield:
                  namespace: "my_app_settings"
                  key: "dropdown_options"
                  value: "Option A\nOption B\nOption C"

                       ↓ (at checkout time)

checkout-ui-dropdown
  └── useAppMetafields() reads "my_app_settings/dropdown_options"
       └── Split by "\n" → ["Option A", "Option B", "Option C"]
            └── Renders <s-select> with dynamic options
                 └── Customer selects → cart metafield saved
```

### Storage Comparison Across Extensions

| Extension | Storage Type | Namespace / Field | Visible To Merchant |
|-----------|-------------|-------------------|---------------------|
| checkout-ui | Cart Attribute | `delivery_note` | Order → Additional details |
| checkout-ui-dropdown | Cart Metafield | `custom/location_option` | Order → Metafields |
| checkout-ui-note | Order Note | *(built-in)* | Order → Customer note |

### Checkout Blocking Flow (checkout-ui only)

```
Customer checks "Delivery Instructions" checkbox
  └── checked = true, text field appears
       └── Customer clicks "Continue" without filling the note
            └── useBuyerJourneyIntercept fires
                 └── canBlockProgress = true AND deliveryNote = ""
                      └── Returns { behavior: "block" }
                           └── Error shown on the note field
                                └── Customer fills note → proceeds normally
```

---

## 6. Features and Screens

### `checkout-ui` — Delivery Instruction Block
- Opt-in checkbox: "This note is for delivery instructions only"
- Conditional text field that appears only when checked
- Real-time cart attribute sync (`delivery_note`) on every keystroke
- Checkout blocking with targeted field error when note is empty
- Rendered as a draggable block in the Checkout Editor

### `checkout-ui-dropdown` — Location Preference Banner
- `<s-banner>` container with heading "Location Preferences"
- Dynamic `<s-select>` populated from `my_app_settings/dropdown_options` metafield
- Pre-fills previously saved selection on page load
- Saves selection to `custom/location_option` cart metafield on change
- Renders nothing if cart metafields are unsupported (graceful fallback)
- Rendered as a draggable block in the Checkout Editor

### `checkout-ui-note` — Customer Note Field
- 10-row multiline text field with a note icon
- Label: "Customer Note"
- Real-time sync to cart order note via `useApplyNoteChange`
- Positioned after the discount/reductions section (fixed target)
- No blocking, no validation — fully optional for the customer

---

## 7. Setup Instructions

### Prerequisites

- Node.js 18+
- [Shopify CLI](https://shopify.dev/docs/apps/tools/cli): `npm install -g @shopify/cli`
- A Shopify Partner account and development store
- An app registered in the Partner Dashboard (Checkout Extensions must be enabled)

### Installation

```bash
cd shopify_app/custom-checkout-extensions
npm install
```

### Configuration

1. Open `shopify.app.toml`.
2. Verify `client_id` matches your app in the Partner Dashboard.
3. `application_url` and `redirect_urls` are updated automatically during local dev.

### Running Locally

```bash
npm run dev
# or:
shopify app dev
```

The CLI will start a tunnel, build all extensions in watch mode, and output an install URL for your development store.

### Testing Extensions in Checkout

1. Install the app on your development store via the CLI URL.
2. Go to **Online Store → Themes → Customize → Checkout** in Shopify Admin.
3. Add the desired extension blocks to the checkout layout.
4. Open the storefront, add a product to cart, and proceed to checkout.

### Connecting the Dropdown to `custom-app`

1. Install and run `custom-app` on the same development store.
2. Open the `custom-app` dashboard → **Checkout Settings**.
3. Enter location options (one per line) and click **Update & Save**.
4. The `checkout-ui-dropdown` extension will now display those options.

### Build

```bash
npm run build
```

### Deploy

```bash
npm run deploy
```

Pushes all three extensions to Shopify. After deployment, merchants add the extensions to their checkout via the Checkout Editor.

### Generate a New Extension

```bash
npm run generate
# or:
shopify app generate extension
```

### Environment Variables

Managed automatically by Shopify CLI during `shopify app dev`. For production:

| Variable | Description |
|----------|-------------|
| `SHOPIFY_API_KEY` | App client ID |
| `SHOPIFY_API_SECRET` | App client secret |
| `NODE_ENV` | `development` or `production` |
