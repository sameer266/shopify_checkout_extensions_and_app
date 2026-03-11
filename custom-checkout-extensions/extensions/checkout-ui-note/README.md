# checkout-ui-note — Customer Note Extension

This is a Shopify Checkout UI Extension that renders a free-text, multiline note field inside the checkout page. Customers can type an order note, which is saved directly to the cart's built-in order note field in real time. The note is attached to the order when it is placed and is visible to the merchant in Shopify Admin.

---

## Overview

| Property | Value |
|----------|-------|
| Extension Name | checkout-ui-note |
| Handle | `checkout-ui-note` |
| Extension Type | `ui_extension` |
| Checkout Target | `purchase.checkout.reductions.render-after` |
| API Version | 2026-01 |
| UID | `db5ec7ec-76b9-6b8a-4c21-bfff7d0624092c77011c` |
| Source File | `src/Checkout.jsx` |
| Framework | Preact |

---

## Folder Structure

```
checkout-ui-note/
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

This is the simplest of the three checkout extensions. It renders a single multiline text field that allows the customer to leave a note with their order. Key behaviors:

1. **10-row multiline text field** with a note icon — spacious enough for detailed instructions.
2. **Real-time note sync** — every character the customer types is immediately committed to the cart's order note via `useApplyNoteChange`.
3. **Positioned after the discount/reductions section** — a natural, expected location for order notes in the checkout flow.
4. **No checkout blocking** — the note is entirely optional. Customers can leave it blank and proceed normally.
5. **No metafields** — uses Shopify's built-in order note field, not a custom metafield, so no additional configuration is needed.

---

## Code Walkthrough — `src/Checkout.jsx`

### Imports and Hooks Used

```jsx
import { useApplyNoteChange } from "@shopify/ui-extensions/checkout/preact";
```

| Hook | Purpose |
|------|---------|
| `useApplyNoteChange()` | Returns a function to update the cart's built-in order note field |

This is intentionally minimal — no metafields, no validation, no blocking. Just a direct note writer.

### State Variables

| State | Type | Purpose |
|-------|------|---------|
| `deliveryNote` | string | Current value of the text field |

### Step-by-Step Flow

**1. Component renders**
`useApplyNoteChange()` is called to get the `applyNoteChange` function. Local state `deliveryNote` is initialized as an empty string.

**2. Customer types**
On every `onChange` event from `<s-text-field>`, the value is extracted (handling both string and event-object response formats for compatibility) and:
- `setDeliveryNote(val)` updates local state so the field reflects the new value.
- `applyNoteChange({ type: "updateNote", note: val })` writes the value to the cart's order note in real time.

**3. Order is placed**
The cart's order note (containing whatever the customer typed) is included in the order data when checkout completes. It appears as "Customer note" in the Shopify Admin order detail page.

### Rendered UI Elements

| Element | Component | Props |
|---------|-----------|-------|
| Stack wrapper | `<s-stack direction="block" gap="base">` | Vertical layout |
| Note text field | `<s-text-field label="Customer Note">` | `multiline={10}`, `icon="note"` |

The `multiline={10}` prop gives the field 10 visible rows, making it comfortable for customers to write longer notes. The `icon="note"` adds a visual note icon inside the field.

---

## `shopify.extension.toml` — Line-by-Line

```toml
api_version = "2026-01"
```
Checkout UI Extensions API version. Governs which hooks and components are available.

```toml
[[extensions]]
name = "checkout-ui-note"
```
Display name shown in the Shopify Checkout Editor block library.

```toml
handle = "checkout-ui-note"
```
URL-safe slug used to identify this extension.

```toml
type = "ui_extension"
```
Declares this as a Checkout UI Extension.

```toml
uid = "db5ec7ec-76b9-6b8a-4c21-bfff7d0624092c77011c"
```
Permanent unique identifier for this extension. Never change this after deployment.

```toml
[[extensions.targeting]]
module = "./src/Checkout.jsx"
```
The Preact component file that serves as the extension entry point.

```toml
target = "purchase.checkout.reductions.render-after"
```
**Unlike the other two extensions**, this one does NOT use `purchase.checkout.block.render`. Instead it targets `purchase.checkout.reductions.render-after`, which places it immediately **after the discount/gift card/coupon code section** in the checkout. This is the most contextually appropriate placement for an order note — customers naturally want to leave a note after they've applied any discounts.

```toml
[extensions.capabilities]
api_access = true
```
Enables Storefront API access. Not actively used in the current implementation but available for future enhancements (e.g., pre-filling based on customer data).

```toml
[[extensions.metafields]]
namespace = "$app"
key = "requestedFreeGift"
```
Pre-loads a `requestedFreeGift` metafield scoped to this app. This metafield is **reserved for future feature expansion** — for example, a free gift request checkbox could be added alongside the note field. The `$app` namespace automatically scopes it to this app.

---

## Data Written to the Order

| Field | Value | Storage |
|-------|-------|---------|
| Order Note | Customer's typed text | Cart order note → Order note |

The note is stored as the standard Shopify order note (not a metafield), visible in:
- **Shopify Admin → Orders → [Order] → Customer note**
- Order confirmation emails (if the theme includes `{{ order.note }}`)
- Admin REST/GraphQL API responses under the `note` field

---

## Comparison to `checkout-ui` (Delivery Instruction Extension)

| Feature | checkout-ui-note | checkout-ui |
|---------|-----------------|-------------|
| Storage | Cart order note | Cart attribute |
| Blocking | No | Yes (optional) |
| Conditional | Always visible | Hidden behind checkbox |
| Position | After reductions | Configurable block |
| Validation | None | Required when checkbox checked |

Both extensions can be active simultaneously — they write to different storage fields and serve different purposes.

---

## Setup & Local Development

### Prerequisites
- Node.js 18+
- Shopify CLI: `npm install -g @shopify/cli`
- Part of the `custom-checkout-extensions` app workspace

### Run Locally

From the root of `custom-checkout-extensions/`:

```bash
npm run dev
# or:
shopify app dev
```

### Test in Checkout

1. Install the app on your development store.
2. Go to **Online Store → Themes → Customize → Checkout** in Shopify Admin.
3. The **"checkout-ui-note"** block will appear automatically after the reductions section (due to its fixed target). Enable it if needed.
4. Open the storefront, add a product, and proceed to checkout.
5. The "Customer Note" text field should appear below the discount code section.
6. Type a note and complete the order.
7. Check the order in Shopify Admin — the note should be visible under **Customer note**.

### Build

```bash
npm run build
```

### Deploy

```bash
npm run deploy
```
