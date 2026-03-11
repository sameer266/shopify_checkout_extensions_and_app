# checkout-ui — Delivery Instruction Extension

This is a Shopify Checkout UI Extension that adds a conditional delivery instructions field to the checkout page. Customers can optionally check a box to reveal a text field for delivery notes. If they check the box but leave the note empty, the extension **blocks checkout progression** until the note is filled in.

---

## Overview

| Property | Value |
|----------|-------|
| Extension Name | delivery-instruction |
| Handle | `delivery-instruction` |
| Extension Type | `ui_extension` |
| Checkout Target | `purchase.checkout.block.render` |
| API Version | 2026-01 |
| UID | `1bd96bdd-81fd-83d9-e619-6765c38cd410f91cb1c0` |
| Source File | `src/Checkout.jsx` |
| Framework | Preact |

---

## Folder Structure

```
checkout-ui/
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

When rendered inside the Shopify checkout, this extension shows:

1. **A checkbox** — labelled "This note is for delivery instructions only". Hidden by default.
2. **A conditional text field** — appears only when the checkbox is checked, prompting the customer to enter delivery instructions.
3. **Checkout blocking** — if the checkbox is checked but the note field is empty, the customer cannot proceed to the next checkout step until they fill it in.
4. **Real-time cart attribute sync** — the delivery note is saved to the cart attribute `delivery_note` on every keystroke, so it is attached to the order when placed.

---

## Code Walkthrough — `src/Checkout.jsx`

### Imports and Hooks Used

```jsx
import { useApplyAttributeChange, useBuyerJourneyIntercept, useAttributeValues }
  from "@shopify/ui-extensions/checkout/preact";
```

| Hook | Purpose |
|------|---------|
| `useAttributeValues(['delivery_note'])` | Reads the previously saved `delivery_note` cart attribute to pre-fill the field on page load/refresh |
| `useApplyAttributeChange()` | Returns a function to write/update cart attributes in real time |
| `useBuyerJourneyIntercept()` | Intercepts checkout step transitions to block or allow progress |

### State Variables

| State | Type | Purpose |
|-------|------|---------|
| `deliveryNote` | string | Current value typed by the customer |
| `checked` | boolean | Whether the checkbox is ticked |
| `validationError` | string | Error message shown on the text field when validation fails |

### Step-by-Step Flow

**1. Checkbox toggle**
When the customer checks the box, `checked` is set to `true` and the delivery note text field appears. When unchecked, `checked` is set to `false`, `deliveryNote` is cleared, and `applyAttributeChange` resets the `delivery_note` cart attribute to an empty string so no stale data remains.

**2. Text field input**
As the customer types, `setDeliveryNote(val)` updates local state and `applyAttributeChange({ type: "updateAttribute", key: "delivery_note", value: val })` syncs the value to the cart attribute in real time.

**3. Checkout blocking**
`useBuyerJourneyIntercept` fires before every checkout step transition. If `canBlockProgress` is `true` (granted in the TOML via `block_progress = true`), the checkbox is checked, and the note is empty, the intercept returns:
```js
{ behavior: "block", errors: [{ message: "Please enter your delivery instructions.", target: "$.cart.attributes.delivery_note" }] }
```
This prevents the customer from advancing and shows the error directly on the field. Otherwise it returns `{ behavior: "allow" }`.

### Rendered UI Elements

| Element | Component | Condition |
|---------|-----------|-----------|
| Checkbox | `<s-checkbox>` | Always visible |
| "Delivery Notes" heading | `<s-text>` | Only when checkbox is checked |
| Instructions text field | `<s-text-field>` | Only when checkbox is checked |

---

## `shopify.extension.toml` — Line-by-Line

```toml
api_version = "2026-01"
```
Sets the Checkout UI Extensions API version. This controls which hooks, components, and capabilities are available to the extension at runtime.

```toml
[[extensions]]
name = "delivery-instruction"
```
The display name shown in the Shopify Checkout Editor when merchants browse available blocks.

```toml
handle = "delivery-instruction"
```
A URL-safe slug used to reference this extension programmatically and in the Shopify Admin.

```toml
type = "ui_extension"
```
Declares this as a Checkout UI Extension (as opposed to a function, theme extension, etc.).

```toml
uid = "1bd96bdd-81fd-83d9-e619-6765c38cd410f91cb1c0"
```
A stable unique identifier assigned to this extension. Shopify uses this to track the extension across deploys and environment changes. Never change this value.

```toml
[[extensions.targeting]]
module = "./src/Checkout.jsx"
```
Points to the Preact component file that is the entry point for this extension.

```toml
target = "purchase.checkout.block.render"
```
Renders the extension as a draggable block in the Checkout Editor, giving merchants full control over where in the checkout it appears.

```toml
[extensions.capabilities]
api_access = true
```
Grants the extension permission to query Shopify's Storefront API directly.

```toml
block_progress = true
```
Grants the extension permission to intercept and block checkout progression using `useBuyerJourneyIntercept`. **Without this, the intercept hook cannot block progress even if it returns `behavior: "block"`.**

```toml
[[extensions.metafields]]
namespace = "$app"
key = "delivery_instructions"
```
Pre-loads this metafield at checkout render time. The `$app` namespace is automatically scoped to this app, ensuring no conflicts with other apps. This metafield is available for future use or settings expansion.

---

## Data Written to the Order

When the customer places an order with a delivery note, the following cart attribute is saved:

| Key | Value | Storage |
|-----|-------|---------|
| `delivery_note` | Customer's typed instructions | Cart attribute → Order attribute |

The merchant can view this attribute in the order details inside Shopify Admin under **Additional details**.

---

## Setup & Local Development

### Prerequisites
- Node.js 18+
- Shopify CLI: `npm install -g @shopify/cli`
- This extension is part of the `custom-checkout-extensions` app workspace

### Run Locally

From the root of `custom-checkout-extensions/`:

```bash
npm run dev
# or:
shopify app dev
```

### Test in Checkout

1. Install the app on your development store via the CLI-generated URL.
2. Go to **Online Store → Themes → Customize → Checkout** in your Shopify Admin.
3. Add the **"delivery-instruction"** block to any section of the checkout.
4. Open your storefront, add a product to the cart, and proceed to checkout.
5. Check the checkbox — the delivery note field should appear.
6. Try proceeding without filling it in — checkout should be blocked with an error.

### Build

```bash
npm run build
```

### Deploy

```bash
npm run deploy
```
