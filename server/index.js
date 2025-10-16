/* eslint-disable @typescript-eslint/no-var-requires */
require("dotenv").config();
const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");
const { env } = require("./config/env");
const { corsMiddleware } = require("./middleware/cors");
const { securityHeaders } = require("./middleware/securityHeaders");
const {
  validate,
  productCreateSchema,
  productUpdateSchema,
  authLoginSchema,
  authRegisterSchema,
  createOrderSchema,
} = require("./middleware/validation");

const prisma = new PrismaClient();
const app = express();

app.use(corsMiddleware);
app.use(securityHeaders);
app.use(express.json());

const PORT = env.PORT;
const JWT_SECRET = env.JWT_SECRET;

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
}

// Auth routes
app.post("/api/auth/register", validate(authRegisterSchema), async (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !password || !name) return res.status(400).json({ message: "Invalid payload" });
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ message: "Email already used" });
  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, name, passwordHash: hashed, role: "user" } });
  const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});

app.post("/api/auth/login", validate(authLoginSchema), async (req, res) => {
  const { email, password } = req.body || {};
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });
  const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});

app.post("/api/auth/logout", (_req, res) => {
  res.json({ ok: true });
});

// Products public
app.get("/api/products", async (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category.trim() : undefined;
  const where = category ? { category } : {};
  const products = await prisma.product.findMany({ where, orderBy: { createdAt: "desc" } });
  res.json(products);
});

app.get("/api/products/:id", async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!product) return res.status(404).json({ message: "Not found" });
  res.json(product);
});

// Admin products
app.post("/api/admin/products", authMiddleware, validate(productCreateSchema), async (req, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
  const created = await prisma.product.create({ data: req.body });
  res.json(created);
});

app.put("/api/admin/products/:id", authMiddleware, validate(productUpdateSchema), async (req, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
  const updated = await prisma.product.update({ where: { id: req.params.id }, data: req.body });
  res.json(updated);
});

app.delete("/api/admin/products/:id", authMiddleware, async (req, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
  await prisma.product.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

// Orders
app.post("/api/orders", authMiddleware, validate(createOrderSchema), async (req, res) => {
  const userId = req.user.sub;
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  if (items.length === 0) return res.status(400).json({ message: "No items" });

  // Load product data and compute total
  const productIds = [...new Set(items.map((i) => i.productId))];
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
  const idToProduct = Object.fromEntries(products.map((p) => [p.id, p]));

  let total = 0;
  const orderItems = items.map((i) => {
    const p = idToProduct[i.productId];
    const price = p ? p.price : 0;
    total += price * i.quantity;
    return { productId: i.productId, quantity: i.quantity, priceAtPurchase: price };
  });

  const order = await prisma.order.create({
    data: {
      userId,
      total,
      status: "pending",
      items: { create: orderItems },
    },
    include: { items: true },
  });
  res.json(order);
});

app.get("/api/orders", authMiddleware, async (req, res) => {
  const userId = req.user.sub;
  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });
  res.json(orders);
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${PORT}`);
});


