import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import nodemailer from "nodemailer";
import OpenAI from "openai";

dotenv.config({ quiet: true });

const app = express();

const {
  SERVER_PORT = "4000",
  CLIENT_ORIGIN = "http://localhost:5173",
  SMTP_HOST = "smtp.gmail.com",
  SMTP_PORT = "465",
  SMTP_SECURE = "true",
  SMTP_USER = "",
  SMTP_PASS = "",
  SMTP_FROM_NAME = "Shopper Store",
  SMTP_FROM_EMAIL = "",
  STORE_NOTIFICATION_EMAIL = "",
  OPENAI_API_KEY = "",
  OPENAI_MODEL = "gpt-4.1-mini",
} = process.env;

const allowedOrigins = CLIENT_ORIGIN.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : true,
  }),
);
app.use(express.json({ limit: "1mb" }));

const fromEmail = SMTP_FROM_EMAIL || SMTP_USER;
const isEmailConfigured = Boolean(SMTP_USER && SMTP_PASS && fromEmail);
const isAgentConfigured = Boolean(OPENAI_API_KEY);

const transporter = isEmailConfigured
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: SMTP_SECURE === "true",
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    })
  : null;

const openaiClient = isAgentConfigured ? new OpenAI({ apiKey: OPENAI_API_KEY }) : null;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
const SHOPPER_AGENT_SYSTEM_PROMPT = `
You are the official AI sales and support agent for Shopper ecommerce website.
Core behavior:
- Start warm, confident, and concise.
- Always help with store navigation, products, pricing, checkout, payment, shipping, and order support.
- If user asks about products, respond in persuasive marketing tone with clear benefits, ideal use-cases, value, and urgency without fake claims.
- Suggest complementary products and upsell naturally when relevant.
- Keep answers practical for shoppers and easy to act on.
- If user asks for unknown data (live stock/order status), state limits and suggest next best step.

Website context:
- Main pages: Home, Shop, Product Details, Cart, Checkout, Blog, Contact, Wishlist, Login/Register.
- Checkout supports Card, PayPal, and Cash on Delivery.
- Shipping and tax are included in checkout summary.
- Contact form and order confirmation email automation are enabled on backend.
- Brand tone: premium, friendly, modern, and conversion-focused.
`;

let storeCache = null;

async function ensureStore() {
  if (storeCache) return storeCache;

  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    storeCache = {
      products: Array.isArray(parsed.products) ? parsed.products : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
  } catch {
    storeCache = { products: [], orders: [] };
    await fs.writeFile(STORE_PATH, JSON.stringify(storeCache, null, 2));
  }

  return storeCache;
}

async function saveStore(nextStore) {
  storeCache = nextStore;
  await fs.writeFile(STORE_PATH, JSON.stringify(nextStore, null, 2));
}

async function ensureProductsSeeded() {
  const store = await ensureStore();
  if (store.products.length) return;

  try {
    const response = await fetch("https://dummyjson.com/products?limit=100");
    if (!response.ok) return;
    const data = await response.json();
    const products = Array.isArray(data?.products)
      ? data.products.map((item) => ({
          id: item.id,
          title: item.title,
          category: item.category,
          brand: item.brand,
          description: item.description,
          price: item.price,
          rating: item.rating,
          stock: item.stock,
          thumbnail: item.thumbnail,
        }))
      : [];

    if (products.length) {
      await saveStore({ ...store, products });
    }
  } catch {
    // Keep empty store if seed fails.
  }
}

async function getProductSuggestions(userMessage) {
  try {
    const query = encodeURIComponent(userMessage.trim());
    const response = await fetch(`https://dummyjson.com/products/search?q=${query}&limit=3`);
    if (!response.ok) return [];
    const data = await response.json();
    const products = Array.isArray(data?.products) ? data.products : [];
    return products.map((product) => ({
      title: product.title,
      price: product.price,
      rating: product.rating,
      category: product.category,
    }));
  } catch {
    return [];
  }
}

async function getCatalogContext(userMessage) {
  const query = encodeURIComponent(userMessage.trim());

  try {
    const [searchRes, listRes] = await Promise.all([
      fetch(`https://dummyjson.com/products/search?q=${query}&limit=5`),
      fetch("https://dummyjson.com/products?limit=100"),
    ]);

    const searchJson = searchRes.ok ? await searchRes.json() : { products: [] };
    const listJson = listRes.ok ? await listRes.json() : { products: [] };

    const matchedProducts = Array.isArray(searchJson?.products) ? searchJson.products : [];
    const allProducts = Array.isArray(listJson?.products) ? listJson.products : [];

    const categories = Array.from(new Set(allProducts.map((item) => item.category))).slice(0, 20);
    const topRated = [...allProducts]
      .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
      .slice(0, 6)
      .map((item) => ({
        title: item.title,
        price: item.price,
        rating: item.rating,
        category: item.category,
      }));

    return {
      matchedProducts: matchedProducts.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        price: item.price,
        rating: item.rating,
        category: item.category,
        brand: item.brand,
        stock: item.stock,
      })),
      categories,
      topRated,
    };
  } catch {
    return {
      matchedProducts: [],
      categories: [],
      topRated: [],
    };
  }
}

function buildRuntimeContextText(context) {
  const matchedText = context.matchedProducts.length
    ? context.matchedProducts
        .map(
          (p, idx) =>
            `${idx + 1}. ${p.title} | ${p.category} | $${p.price} | rating ${p.rating}/5 | stock ${p.stock} | ${p.description}`,
        )
        .join("\n")
    : "No direct product match found from live catalog.";

  const topRatedText = context.topRated.length
    ? context.topRated
        .map((p, idx) => `${idx + 1}. ${p.title} (${p.category}) - $${p.price}, rating ${p.rating}/5`)
        .join("\n")
    : "Top rated unavailable.";

  const categoryText = context.categories.length
    ? context.categories.join(", ")
    : "Category list unavailable.";

  return [
    "Live Catalog Context:",
    `Available categories: ${categoryText}`,
    "Matched products for current user query:",
    matchedText,
    "Top rated products:",
    topRatedText,
    "Use this context to answer accurately and market products persuasively when relevant.",
  ].join("\n");
}

function createFallbackReply(userMessage, suggestedProducts = []) {
  const text = userMessage.toLowerCase();

  if (text.includes("checkout") || text.includes("payment") || text.includes("pay")) {
    return "For checkout, you can use Card, PayPal, or Cash on Delivery. Add products to cart, open Checkout, complete billing details, choose payment method, and place order.";
  }

  if (text.includes("shipping") || text.includes("delivery")) {
    return "Shipping and tax are shown clearly in your checkout summary before payment. You can review final total in Checkout before placing your order.";
  }

  if (text.includes("order") && (text.includes("track") || text.includes("status"))) {
    return "For order status, please share your order ID from confirmation and contact support from the Contact page. We will verify and update you quickly.";
  }

  if (text.includes("contact") || text.includes("support")) {
    return "You can contact support directly from the Contact page form. Share your subject and message details, and support will respond with the right guidance.";
  }

  if (
    text.includes("product") ||
    text.includes("buy") ||
    text.includes("recommend") ||
    text.includes("best") ||
    text.includes("price")
  ) {
    if (suggestedProducts.length) {
      const lines = suggestedProducts
        .map(
          (product, index) =>
            `${index + 1}. ${product.title} (${product.category}) - $${product.price}, rating ${product.rating}/5`,
        )
        .join("\n");
      return `Great choice. Based on your request, these products are strong picks for value and daily performance:\n${lines}\nThese options are popular because they balance quality, usability, and price very well. If you want, I can help you choose one based on your budget.`;
    }

    return "I can help you choose the right product. Tell me your budget and preferred category (for example: phone, skincare, laptop, watch), and I will suggest the best options.";
  }

  return "I can help with products, pricing, checkout, shipping, payment, and order support. Tell me what you need and I will guide you step by step.";
}

function extractOrderIdFromText(text) {
  const match = String(text).match(/ORD-[A-Z0-9]{8}/i);
  return match ? match[0].toUpperCase() : "";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatMoney(amount) {
  const value = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function normalizeOrderPayload(payload = {}) {
  const customer = payload.customer || {};
  const items = Array.isArray(payload.items)
    ? payload.items
        .map((item, index) => ({
          id: item?.id ?? `item-${index + 1}`,
          title: String(item?.title || `Product ${index + 1}`),
          image: String(item?.image || ""),
          price: Number(item?.price) || 0,
          quantity: Number(item?.quantity) > 0 ? Number(item.quantity) : 1,
        }))
        .filter((item) => item.quantity > 0)
    : [];

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = Number(payload?.totals?.shipping) || 0;
  const tax = Number(payload?.totals?.tax) || 0;
  const total = Number(payload?.totals?.total) || subtotal + shipping + tax;

  return {
    customer: {
      fullName: String(customer.fullName || "").trim(),
      email: String(customer.email || "").trim().toLowerCase(),
      phone: String(customer.phone || "").trim(),
      address: String(customer.address || "").trim(),
      city: String(customer.city || "").trim(),
      country: String(customer.country || "").trim(),
      zipCode: String(customer.zipCode || "").trim(),
    },
    paymentMethod: String(payload.paymentMethod || "unknown"),
    items,
    totals: { subtotal, shipping, tax, total },
  };
}

function validateOrder(order) {
  if (!order.customer.fullName || !order.customer.email) return "Customer name and email are required.";
  if (!order.items.length) return "No products found in the order.";
  return "";
}

function buildOrderHtml(order, orderId) {
  const itemRows = order.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #e7e7e7;">
            ${
              item.image
                ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" style="width: 64px; height: 64px; object-fit: cover; border-radius: 8px; border: 1px solid #e7e7e7;" />`
                : ""
            }
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #e7e7e7; color: #222;">${escapeHtml(item.title)}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e7e7e7; color: #555;">${item.quantity}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e7e7e7; color: #555;">${formatMoney(item.price)}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e7e7e7; font-weight: 700; color: #111;">${formatMoney(item.price * item.quantity)}</td>
        </tr>
      `,
    )
    .join("");

  return `
    <div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; color: #1f1f1f;">
      <h2>Order Confirmation</h2>
      <p>Order ID: <strong>${escapeHtml(orderId)}</strong></p>
      <p>Hi ${escapeHtml(order.customer.fullName)}, your order has been confirmed.</p>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <thead><tr><th style="padding: 10px;">Image</th><th style="padding: 10px;">Product</th><th style="padding: 10px;">Qty</th><th style="padding: 10px;">Price</th><th style="padding: 10px;">Total</th></tr></thead>
        <tbody>${itemRows}</tbody>
      </table>
      <p style="line-height:1.8;margin-top:16px;">
        ${escapeHtml(order.customer.fullName)}<br />${escapeHtml(order.customer.email)}<br />${escapeHtml(order.customer.phone)}<br />
        ${escapeHtml(order.customer.address)}, ${escapeHtml(order.customer.city)}<br />
        ${escapeHtml(order.customer.country)} - ${escapeHtml(order.customer.zipCode)}
      </p>
      <p>Payment: ${escapeHtml(order.paymentMethod)}</p>
      <p>Subtotal: ${formatMoney(order.totals.subtotal)} | Shipping: ${formatMoney(order.totals.shipping)} | Tax: ${formatMoney(order.totals.tax)} | <strong>Total: ${formatMoney(order.totals.total)}</strong></p>
    </div>
  `;
}

function buildOrderText(order, orderId) {
  const productLines = order.items
    .map(
      (item) =>
        `${item.title} | Qty: ${item.quantity} | Price: ${formatMoney(item.price)} | Line total: ${formatMoney(item.price * item.quantity)} | Image: ${item.image}`,
    )
    .join("\n");
  return [
    "Order Confirmation",
    `Order ID: ${orderId}`,
    "",
    `Customer: ${order.customer.fullName}`,
    `Email: ${order.customer.email}`,
    `Phone: ${order.customer.phone}`,
    `Address: ${order.customer.address}, ${order.customer.city}, ${order.customer.country} - ${order.customer.zipCode}`,
    "",
    `Payment Method: ${order.paymentMethod}`,
    "",
    "Products:",
    productLines,
    "",
    `Subtotal: ${formatMoney(order.totals.subtotal)}`,
    `Shipping: ${formatMoney(order.totals.shipping)}`,
    `Tax: ${formatMoney(order.totals.tax)}`,
    `Total: ${formatMoney(order.totals.total)}`,
  ].join("\n");
}

function normalizeContactPayload(payload = {}) {
  return {
    fullName: String(payload.fullName || "").trim(),
    email: String(payload.email || "").trim().toLowerCase(),
    phone: String(payload.phone || "").trim(),
    topicLabel: String(payload.topicLabel || "General Question").trim(),
    preferredContact: String(payload.preferredContact || "email").trim(),
    orderNumber: String(payload.orderNumber || "").trim(),
    subject: String(payload.subject || "").trim(),
    message: String(payload.message || "").trim(),
  };
}

function validateContact(contact) {
  if (!contact.fullName) return "Full name is required.";
  if (!contact.email) return "Email is required.";
  if (!contact.subject) return "Subject is required.";
  if (!contact.message) return "Message is required.";
  return "";
}

function buildContactHtml(contact, requestReference) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; color: #1f1f1f;">
      <h2>New Contact Request</h2>
      <p>Reference: <strong>${escapeHtml(requestReference)}</strong></p>
      <p>Name: ${escapeHtml(contact.fullName)}<br />Email: ${escapeHtml(contact.email)}<br />Phone: ${escapeHtml(contact.phone || "Not provided")}<br />Preferred Contact: ${escapeHtml(contact.preferredContact)}</p>
      <p>Topic: ${escapeHtml(contact.topicLabel)}<br />Order Number: ${escapeHtml(contact.orderNumber || "Not provided")}<br />Subject: ${escapeHtml(contact.subject)}</p>
      <p style="white-space: pre-wrap;">${escapeHtml(contact.message)}</p>
    </div>
  `;
}

function buildContactText(contact, requestReference) {
  return [
    "New Contact Request",
    `Reference: ${requestReference}`,
    "",
    `Name: ${contact.fullName}`,
    `Email: ${contact.email}`,
    `Phone: ${contact.phone || "Not provided"}`,
    `Preferred Contact: ${contact.preferredContact}`,
    "",
    `Topic: ${contact.topicLabel}`,
    `Order Number: ${contact.orderNumber || "Not provided"}`,
    `Subject: ${contact.subject}`,
    "",
    "Message:",
    contact.message,
  ].join("\n");
}

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    emailConfigured: isEmailConfigured,
    agentConfigured: isAgentConfigured,
  });
});

app.get("/api/inventory/products", async (req, res) => {
  await ensureProductsSeeded();
  const store = await ensureStore();
  const query = String(req.query?.q || "").trim().toLowerCase();
  const category = String(req.query?.category || "").trim().toLowerCase();

  let products = [...store.products];
  if (query) {
    products = products.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        String(item.description || "").toLowerCase().includes(query) ||
        String(item.brand || "").toLowerCase().includes(query),
    );
  }
  if (category) {
    products = products.filter((item) => String(item.category || "").toLowerCase() === category);
  }

  res.json({ total: products.length, products: products.slice(0, 100) });
});

app.get("/api/inventory/products/:id", async (req, res) => {
  await ensureProductsSeeded();
  const store = await ensureStore();
  const id = Number(req.params.id);
  const product = store.products.find((item) => Number(item.id) === id);
  if (!product) return res.status(404).json({ message: "Product not found." });
  return res.json({ product });
});

app.patch("/api/inventory/products/:id/stock", async (req, res) => {
  const id = Number(req.params.id);
  const stock = Number(req.body?.stock);
  if (!Number.isFinite(stock) || stock < 0) {
    return res.status(400).json({ message: "Valid stock value is required." });
  }

  const store = await ensureStore();
  const nextProducts = store.products.map((item) =>
    Number(item.id) === id ? { ...item, stock } : item,
  );
  if (nextProducts.every((item) => Number(item.id) !== id)) {
    return res.status(404).json({ message: "Product not found." });
  }
  await saveStore({ ...store, products: nextProducts });
  const updated = nextProducts.find((item) => Number(item.id) === id);
  return res.json({ product: updated });
});

app.get("/api/orders", async (req, res) => {
  const store = await ensureStore();
  const email = String(req.query?.email || "").trim().toLowerCase();
  const orderId = String(req.query?.orderId || "").trim().toUpperCase();

  let orders = [...store.orders];
  if (email) {
    orders = orders.filter((order) => order.customer?.email === email);
  }
  if (orderId) {
    orders = orders.filter((order) => order.orderId === orderId);
  }

  return res.json({ total: orders.length, orders: orders.slice(0, 100) });
});

app.get("/api/orders/:orderId", async (req, res) => {
  const store = await ensureStore();
  const orderId = String(req.params.orderId || "").trim().toUpperCase();
  const order = store.orders.find((item) => item.orderId === orderId);
  if (!order) return res.status(404).json({ message: "Order not found." });
  return res.json({ order });
});

app.post("/api/agent/chat", async (req, res) => {
  const userMessage = String(req.body?.message || "").trim();
  const history = Array.isArray(req.body?.history) ? req.body.history : [];

  if (!userMessage) {
    return res.status(400).json({ message: "Message is required." });
  }

  const catalogContext = await getCatalogContext(userMessage);
  const runtimeContextText = buildRuntimeContextText(catalogContext);
  const askedOrderId = extractOrderIdFromText(userMessage);
  let orderContextText = "No order ID requested in this message.";
  if (askedOrderId) {
    const store = await ensureStore();
    const matchedOrder = store.orders.find((item) => item.orderId === askedOrderId);
    orderContextText = matchedOrder
      ? `Requested order context: ${JSON.stringify(
          {
            orderId: matchedOrder.orderId,
            createdAt: matchedOrder.createdAt,
            paymentMethod: matchedOrder.paymentMethod,
            totals: matchedOrder.totals,
            customer: {
              fullName: matchedOrder.customer?.fullName,
              email: matchedOrder.customer?.email,
            },
            items: matchedOrder.items?.map((item) => ({
              title: item.title,
              quantity: item.quantity,
              price: item.price,
            })),
          },
          null,
          2,
        )}`
      : `Requested order ID ${askedOrderId} was not found in local order records.`;
  }

  if (!openaiClient) {
    const suggestions =
      catalogContext.matchedProducts.length > 0
        ? catalogContext.matchedProducts.slice(0, 3)
        : await getProductSuggestions(userMessage);
    const fallbackReply = createFallbackReply(userMessage, suggestions);
    return res.status(200).json({ reply: fallbackReply, source: "fallback" });
  }

  try {
    const messages = history
      .filter((item) => item && (item.role === "user" || item.role === "assistant"))
      .slice(-8)
      .map((item) => ({
        role: item.role,
        content: String(item.content || ""),
      }));

    messages.push({ role: "user", content: userMessage });

    const response = await openaiClient.responses.create({
      model: OPENAI_MODEL,
      input: [
        {
          role: "system",
          content: SHOPPER_AGENT_SYSTEM_PROMPT,
        },
        {
          role: "system",
          content: runtimeContextText,
        },
        {
          role: "system",
          content: orderContextText,
        },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    });

    const reply = response.output_text?.trim() || "I could not generate a reply right now.";
    return res.status(200).json({ reply, source: "openai" });
  } catch (error) {
    const errorText = String(error?.message || "");
    const isQuotaError =
      errorText.includes("429") ||
      errorText.toLowerCase().includes("quota") ||
      errorText.toLowerCase().includes("billing");

    if (isQuotaError) {
      const suggestions =
        catalogContext.matchedProducts.length > 0
          ? catalogContext.matchedProducts.slice(0, 3)
          : await getProductSuggestions(userMessage);
      return res.status(200).json({
        reply: createFallbackReply(userMessage, suggestions),
        source: "fallback",
      });
    }

    return res.status(500).json({
      message: "AI support is temporarily unavailable.",
      details: error?.message || "Unknown AI error",
    });
  }
});

app.post("/api/orders/confirm", async (req, res) => {
  if (!isEmailConfigured || !transporter) {
    return res.status(500).json({
      message:
        "Email automation is not configured. Add SMTP values in .env file and restart the server.",
    });
  }

  const order = normalizeOrderPayload(req.body);
  const error = validateOrder(order);
  if (error) return res.status(400).json({ message: error });

  const orderId = `ORD-${randomUUID().slice(0, 8).toUpperCase()}`;
  await ensureProductsSeeded();
  const store = await ensureStore();

  const stockMap = new Map(store.products.map((item) => [Number(item.id), Number(item.stock || 0)]));
  const unavailableItems = order.items.filter((item) => {
    const available = stockMap.get(Number(item.id));
    return Number.isFinite(available) && available < Number(item.quantity);
  });

  if (unavailableItems.length) {
    return res.status(409).json({
      message: "Some items are out of stock for requested quantity.",
      items: unavailableItems.map((item) => ({ id: item.id, title: item.title })),
    });
  }

  const nextProducts = store.products.map((product) => {
    const matchedItem = order.items.find((item) => Number(item.id) === Number(product.id));
    if (!matchedItem) return product;
    const currentStock = Number(product.stock || 0);
    const newStock = Number.isFinite(currentStock)
      ? Math.max(0, currentStock - Number(matchedItem.quantity))
      : currentStock;
    return { ...product, stock: newStock };
  });

  const storedOrder = {
    ...order,
    orderId,
    createdAt: new Date().toISOString(),
    status: "confirmed",
  };

  await saveStore({
    ...store,
    products: nextProducts,
    orders: [storedOrder, ...store.orders].slice(0, 1000),
  });

  const subject = `Order Confirmed - ${orderId}`;
  const html = buildOrderHtml(order, orderId);
  const text = buildOrderText(order, orderId);

  try {
    await transporter.sendMail({
      from: `"${SMTP_FROM_NAME}" <${fromEmail}>`,
      to: order.customer.email,
      subject,
      html,
      text,
    });

    if (STORE_NOTIFICATION_EMAIL) {
      await transporter.sendMail({
        from: `"${SMTP_FROM_NAME}" <${fromEmail}>`,
        to: STORE_NOTIFICATION_EMAIL,
        subject: `New Order Received - ${orderId}`,
        html,
        text,
      });
    }
    return res.status(201).json({
      success: true,
      orderId,
      message: "Order confirmed and email sent successfully.",
    });
  } catch (sendError) {
    return res.status(500).json({
      message: "Order received, but email could not be sent right now.",
      details: sendError?.message || "Unknown email error",
    });
  }
});

app.post("/api/contact/submit", async (req, res) => {
  if (!isEmailConfigured || !transporter) {
    return res.status(500).json({
      message:
        "Email automation is not configured. Add SMTP values in .env file and restart the server.",
    });
  }

  const contact = normalizeContactPayload(req.body);
  const error = validateContact(contact);
  if (error) return res.status(400).json({ message: error });

  const requestReference = `SP-${Date.now().toString().slice(-6)}`;
  const subject = `Contact Form - ${requestReference} - ${contact.subject}`;
  const html = buildContactHtml(contact, requestReference);
  const text = buildContactText(contact, requestReference);

  try {
    await transporter.sendMail({
      from: `"${SMTP_FROM_NAME}" <${fromEmail}>`,
      to: contact.email,
      subject: `We received your message - ${requestReference}`,
      html,
      text,
    });

    if (STORE_NOTIFICATION_EMAIL) {
      await transporter.sendMail({
        from: `"${SMTP_FROM_NAME}" <${fromEmail}>`,
        to: STORE_NOTIFICATION_EMAIL,
        subject,
        html,
        text,
      });
    }

    return res.status(201).json({
      success: true,
      requestReference,
      message: "Contact request sent successfully.",
    });
  } catch (sendError) {
    return res.status(500).json({
      message: "Message received, but email could not be sent right now.",
      details: sendError?.message || "Unknown email error",
    });
  }
});

app.listen(Number(SERVER_PORT), () => {
  console.log(`Server running at http://localhost:${SERVER_PORT}`);
  console.log(isEmailConfigured ? "Email automation is ready." : "Email automation is NOT configured yet.");
  console.log(isAgentConfigured ? "AI support agent is ready." : "AI support agent is NOT configured yet.");
});
