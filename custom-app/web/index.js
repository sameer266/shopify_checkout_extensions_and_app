import express from "express";
import { readFileSync } from "fs";
import { join } from "path";
import serveStatic from "serve-static";

import shopify from "./shopify.js";
import productCreator from "./product-creator.js";
import PrivacyWebhookHandlers from "./privacy.js";

const PORT = parseInt(process.env.BACKEND_PORT || process.env.PORT || "3000", 10);
const STATIC_PATH =
  process.env.NODE_ENV === "production"
    ? `${process.cwd()}/frontend/dist`
    : `${process.cwd()}/frontend/`;

const app = express();
app.use(express.json());

// Shopify auth & webhooks
app.get(shopify.config.auth.path, shopify.auth.begin());
app.get(
  shopify.config.auth.callbackPath,
  shopify.auth.callback(),
  shopify.redirectToShopifyOrAppRoot()
);
app.post(
  shopify.config.webhooks.path,
  shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers })
);

// Protect API routes with Shopify session
app.use("/api/*", shopify.validateAuthenticatedSession());

// ---------------- API ROUTES ----------------

//  Get shop info
app.get("/api/store/info", async (req, res) => {
  try {
    const storeInfo = await shopify.api.rest.Shop.all({
      session: res.locals.shopify.session,
    });
    res.status(200).json({ data: storeInfo.data });
  } catch (err) {
    console.error("Error fetching store info:", err);
    res.status(401).json({ error: "Not authenticated" });
  }
});

//  Get products count
app.get("/api/products/count", async (req, res) => {
  try {
    const client = new shopify.api.clients.Graphql({
      session: res.locals.shopify.session,
    });
    const countData = await client.request(`
      query {
        productsCount {
          count
        }
      }
    `);
    res.status(200).json({ count: countData.data.productsCount.count });
  } catch (err) {
    console.error("Error fetching products count:", err);
    res.status(500).json({ error: "Failed to fetch products count" });
  }
});


app.get("/api/orders", async (req, res) => {
  try {
  
    const client = new shopify.api.clients.Rest({ session: res.locals.shopify.session });

    const ordersResponse = await client.get({
      path: "orders",
      query: { limit: 50, status: "any" }, 
    });

    res.status(200).json({ orders: ordersResponse.body.orders });
  } catch (err) {
    console.error("Error fetching orders:", err);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});


// GET /api/customers - fetch Shopify customers
app.get("/api/customers", async (req, res) => {
  try {
    const client = new shopify.api.clients.Rest({ session: res.locals.shopify.session });

    const customersResponse = await client.get({
      path: "customers",
      query: { limit: 50 }, // adjust limit as needed
    });


    res.status(200).json({ customers: customersResponse.body.customers });
  } catch (err) {
    console.error("Error fetching customers:", err);
    res.status(500).json({ error: "Failed to fetch customers" });
  }
});



//  Get orders count
app.get("/api/orders/count", async (req, res) => {
  try {
    const client = new shopify.api.clients.Graphql({
      session: res.locals.shopify.session,
    });
    const ordersData = await client.request(`
      query {
        orders {
          totalCount
        }
      }
    `);
    res.status(200).json({ count: ordersData.data.orders.totalCount });
  } catch (err) {
    console.error("Error fetching orders count:", err);
    res.status(500).json({ error: "Failed to fetch orders count" });
  }
});

// Get collections
app.get("/api/collections", async (req, res) => {
  try {
    const client = new shopify.api.clients.Graphql({
      session: res.locals.shopify.session,
    });
    const collectionsData = await client.request(`
      query {
        collections(first: 20) {
          edges {
            node {
              id
              title
              handle
            }
          }
        }
      }
    `);
    res.status(200).json({ collections: collectionsData.data.collections.edges });
  } catch (err) {
    console.error("Error fetching collections:", err);
    res.status(500).json({ error: "Failed to fetch collections" });
  }
});


app.get("/api/products", async (req, res) => {
  try {
  
    const client = new shopify.api.clients.Rest({ session: res.locals.shopify.session });
    const products = await client.get({
      path: "products",
      query: { limit: 50 }, // get first 50 products
    });

    res.status(200).json({ products: products.body.products });
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});


// 5 Create sample products
app.post("/api/products", async (req, res) => {
  try {
    await productCreator(res.locals.shopify.session);
    res.status(200).json({ success: true });
  } catch (err) {
    console.error("Failed to create products:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

//   Save options or dropdown
app.post("/api/save-options", async (req, res) => {
  try {
    const { locationOption } = req.body;

    if (!locationOption) {
      return res.status(400).json({ success: false, error: "Value is required" });
    }
    console.log("Saving location option:", locationOption);

    const client = new shopify.api.clients.Rest({ session: res.locals.shopify.session });
    
    await client.post({
      path: "metafields",
      data: {
        metafield: {
          namespace: "my_app_settings",
          key: "dropdown_options",
          value: locationOption, 
          type: "multi_line_text_field" // Changed to multi_line for new lines (\n)
        },
      },
    });

    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Metafield Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});


// Get existing options
app.get("/api/get-options", async (req, res) => {
  try {
    const client = new shopify.api.clients.Rest({ session: res.locals.shopify.session });
  
    const response = await client.get({ path: "metafields" });
    
    const metafield = response.body.metafields.find(
      (m) => m.namespace === "my_app_settings" && m.key === "dropdown_options"
    );

    res.status(200).json({ value: metafield ? metafield.value : "" });
  } catch (error) {
    console.error("Failed to fetch metafield:", error);
    res.status(500).json({ error: error.message });
  }
});


// Serve frontend
app.use(shopify.cspHeaders());
app.use(serveStatic(STATIC_PATH, { index: false }));

app.use("/*", shopify.ensureInstalledOnShop(), async (_req, res) => {
  const html = readFileSync(join(STATIC_PATH, "index.html")).toString();
  res.status(200)
    .set("Content-Type", "text/html")
    .send(html.replace("%VITE_SHOPIFY_API_KEY%", process.env.SHOPIFY_API_KEY || ""));
});

app.listen(PORT, () => {
  console.log(`Shopify app backend running on port ${PORT}`);
});