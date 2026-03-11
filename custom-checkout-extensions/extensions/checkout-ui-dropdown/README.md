# checkout-ui-dropdown — Location Preference Dropdown Extension

This is a Shopify Checkout UI Extension that renders a dynamic dropdown (select) menu inside the checkout page. The dropdown options are **configured by the merchant** inside the `custom-app` admin dashboard and stored as a Shopify metafield. The extension reads these options live at checkout time and saves the customer's selection back to the cart as a metafield.

---

## Overview

| Property | Value |
|----------|-------|
| Extension Name | checkout-ui-dropdown |
| Handle | `checkout-ui-dropdown` |
| Extension Type | `ui_extension` |
| Checkout Target | `purchase.checkout.block.render` |
| API Version | 2026-01 |
| UID | `8e92dc54-3515-4223-2433-c56b7346591dcecc72cc` |
| Source File | `src/Checkout.jsx` |
| Framework | Preact |

---

## Folder Structure

```
checkout-ui-dropdown/
├── src/
│   └── Checkout.jsx          # Main extension component (Preact)
├── locales/                  # i18n translation files
├── dist/                     # Compiled/built output
├── shopify.extension.toml    # Extension configuration
├── shopify.d.ts              # Shopify type declarations
├── tsconfig.json             # TypeScript configuration
└── README.md                 # This file
```

---

## What This Extension Does

This extension creates a **merchant-configurable location preference selector** inside checkout:

1. Reads dropdown options from a shop metafield (`my_app_settings/dropdown_options`) written by the `custom-app` admin application.
2. Renders a banner with a `<s-select>` dropdown populated with those options.
3. Pre-fills the dropdown with the customer's previously saved selection (if any) from the `custom/location_option` cart metafield.
4. Saves the customer's selection to the cart as a metafield (`custom/location_option`) so it is attached to the placed order.
5. Renders nothing if the checkout runtime doesn't support cart metafields, avoiding errors.

---

## Cross-App Data Flow

This extension is the **consumer side** of a cross-app metafield bridge:

```
custom-app Admin Dashboard
  └── Merchant enters options in SaveDropDown (one per line)
       └── POST /api/save-options
            └── Shopify metafield written:
                  namespace: "my_app_settings"
                  key: "dropdown_options"
                  value: "Kathmandu\nPokhara\nBhaktapur"

                              ↓ (at checkout time)

checkout-ui-dropdown Extension
  └── useAppMetafields() loads "my_app_settings/dropdown_options"
       └── Value split by "\n" → ["Kathmandu", "Pokhara", "Bhaktapur"]
            └── <s-select> renders with these as <s-option> items
                 └── Customer selects "Pokhara"
                      └── applyMetafieldsChange saves:
                            namespace: "custom"
                            key: "location_option"
                            value: "Pokhara"
                               └── Saved on the cart → order
```

---

## Code Walkthrough — `src/Checkout.jsx`

### Imports and Hooks Used

```jsx
import { useAppMetafields, useApplyMetafieldsChange, useInstructions }
  from "@shopify/ui-extensions/checkout/preact";
```

| Hook | Purpose |
|------|---------|
| `useAppMetafields()` | Returns all metafields pre-loaded for this extension (declared in TOML) |
| `useApplyMetafieldsChange()` | Returns a function to write/update cart metafields |
| `useInstructions()` | Returns checkout capability flags — used to check if cart metafields are supported |

### Key Logic — Parsing Options from Metafield

```jsx
const optionsArray = useMemo(() => {
  const raw = appMetafields.find(
    (m) => m.metafield.namespace === "my_app_settings" && m.metafield.key === "dropdown_options"
  )?.metafield.value || "";

  return raw.split("\n").map((opt) => opt.trim()).filter((opt) => opt !== "");
}, [appMetafields]);
```

Finds the merchant's saved options string, splits it by newline, trims whitespace, and filters out blanks. If no metafield is found, `optionsArray` is `[]` and only the placeholder "Select an option" renders.

### Key Logic — Reading Previously Saved Selection

```jsx
const savedValue = useMemo(() => {
  return appMetafields.find(
    (m) => m.metafield.namespace === "custom" && m.metafield.key === "location_option"
  )?.metafield.value || "";
}, [appMetafields]);
```

Reads the customer's last saved selection from the cart metafield and uses it to pre-populate the dropdown on load.

### Key Logic — Ref Guards Preventing Overwrite

Two refs (`isSaving` and `userHasSelected`) prevent a race condition where the `useEffect` watching `savedValue` could overwrite a selection the user just made while the metafield save is in progress.

### Selection Save Handler

When a customer picks an option, `applyMetafieldsChange` is called with:
```js
{
  type: "updateCartMetafield",
  metafield: {
    namespace: "custom",
    key: "location_option",
    type: "single_line_text_field",
    value: selectedValue
  }
}
```

If the result type is `"error"`, the error is logged but the UI remains functional.

### Guard: Unsupported Checkout

```jsx
if (!instructions?.metafields?.canSetCartMetafields) return null;
```

If the checkout runtime doesn't support setting cart metafields (e.g., some non-extensible checkout configurations), the component returns `null` and nothing is rendered — preventing a broken UI.

### Rendered UI Elements

| Element | Component | Description |
|---------|-----------|-------------|
| Banner wrapper | `<s-banner heading="Location Preferences">` | Container with heading |
| Descriptive text | `<s-text>` | "Please select your location preference:" |
| Dropdown | `<s-select label="Location">` | Dynamically populated select menu |
| Default option | `<s-option value="">` | "Select an option" placeholder |
| Dynamic options | `<s-option>` × N | One per line from the metafield |

---

## `shopify.extension.toml` — Line-by-Line

```toml
api_version = "2026-01"
```
Checkout UI Extensions API version. Governs which components and hooks are available.

```toml
name = "checkout-ui-dropdown"
handle = "checkout-ui-dropdown"
type = "ui_extension"
uid = "8e92dc54-3515-4223-2433-c56b7346591dcecc72cc"
```
Extension identity. `uid` is permanent — never modify it after the extension is deployed.

```toml
[[extensions.targeting]]
module = "./src/Checkout.jsx"
target = "purchase.checkout.block.render"
```
Renders the extension as a configurable block in the Checkout Editor. Merchants can drag it to any position.

```toml
[extensions.capabilities]
api_access = true
```
Enables Storefront API access within the extension. `block_progress` is **not set** — this extension does not block checkout.

```toml
[[extensions.metafields]]
namespace = "custom"
key = "location_option"
```
Pre-loads the customer's previously saved location selection from the cart at render time. This enables the dropdown to be pre-filled without an extra API call.

```toml
[[extensions.metafields]]
namespace = "my_app_settings"
key = "dropdown_options"
```
Pre-loads the merchant-configured options string written by the `custom-app`. This is the **cross-app data bridge** — without this declaration, the extension would not receive the merchant's configured options.

---

## Data Written to the Order

| Key | Namespace | Value | Storage |
|-----|-----------|-------|---------|
| `location_option` | `custom` | Customer's selected location | Cart metafield → Order metafield |

The selected location is available on the order's cart metafields and can be retrieved via the Admin API after the order is placed.

---

## Setup & Local Development

### Prerequisites
- Node.js 18+
- Shopify CLI: `npm install -g @shopify/cli`
- The `custom-app` must be installed on the same store and the dropdown options must be configured via its **Checkout Settings** panel

### Run Locally

From the root of `custom-checkout-extensions/`:

```bash
npm run dev
# or:
shopify app dev
```

### Configure Dropdown Options

1. Open the `custom-app` in your Shopify Admin.
2. Navigate to the **Checkout Settings** section (SaveDropDown panel).
3. Enter your desired options, one per line (e.g., `Kathmandu`, `Pokhara`, `Lalitpur`).
4. Click **Update & Save**.
5. The dropdown in checkout will now show these options.

### Test in Checkout

1. Go to **Online Store → Themes → Customize → Checkout**.
2. Add the **"checkout-ui-dropdown"** block to the checkout.
3. Open the storefront, add a product, and proceed to checkout.
4. The banner and dropdown should appear with your configured options.
5. Select an option — it will be saved to the cart metafield.

### Build

```bash
npm run build
```

### Deploy

```bash
npm run deploy
```
