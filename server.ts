import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

// Define Data interfaces on the server
interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
  imageUrl: string;
  isAvailable: boolean;
}

const PORT = 3000;
const DATA_DIR = path.join(process.cwd(), "data");
const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");

// Ensure data directory and products file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// In-memory active admin tokens (simple, safe, restart-resilient if we use a default secret)
const ACTIVE_TOKENS = new Set<string>();
const ADMIN_EMAIL = "admin@fruitstore.com";
const ADMIN_PASSWORD_HASH = "admin123"; // Simple credential for demo/admin usage

// Load products helper
function loadProducts(): Product[] {
  try {
    if (fs.existsSync(PRODUCTS_FILE)) {
      const data = fs.readFileSync(PRODUCTS_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading products file, returning empty array:", error);
  }
  return [];
}

// Save products helper
function saveProducts(products: Product[]) {
  try {
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing products file:", error);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Middleware: Auth check
  const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ error: "Unauthorized: Missing authentication token" });
      return;
    }
    const token = authHeader.split(" ")[1];
    if (!ACTIVE_TOKENS.has(token)) {
      res.status(401).json({ error: "Unauthorized: Invalid or expired token" });
      return;
    }
    next();
  };

  // --- API ROUTES ---

  // 1. Get all products
  app.get("/api/products", (req, res) => {
    const products = loadProducts();
    res.json(products);
  });

  // 2. Add product (Admin only)
  app.post("/api/products", requireAdmin, (req, res) => {
    const { name, description, price, unit, imageUrl, isAvailable } = req.body;
    
    if (!name || price === undefined || !unit || !imageUrl) {
      res.status(400).json({ error: "Missing required fields: name, price, unit, and imageUrl are required." });
      return;
    }

    const products = loadProducts();
    const newProduct: Product = {
      id: "prod-" + Date.now(),
      name: String(name),
      description: description ? String(description) : "",
      price: Number(price),
      unit: String(unit),
      imageUrl: String(imageUrl),
      isAvailable: isAvailable !== false
    };

    products.push(newProduct);
    saveProducts(products);
    res.status(201).json(newProduct);
  });

  // 3. Update product (Admin only)
  app.put("/api/products/:id", requireAdmin, (req, res) => {
    const { id } = req.params;
    const { name, description, price, unit, imageUrl, isAvailable } = req.body;

    const products = loadProducts();
    const productIndex = products.findIndex(p => p.id === id);

    if (productIndex === -1) {
      res.status(404).json({ error: `Product with ID ${id} not found.` });
      return;
    }

    const existing = products[productIndex];
    const updatedProduct: Product = {
      ...existing,
      name: name !== undefined ? String(name) : existing.name,
      description: description !== undefined ? String(description) : existing.description,
      price: price !== undefined ? Number(price) : existing.price,
      unit: unit !== undefined ? String(unit) : existing.unit,
      imageUrl: imageUrl !== undefined ? String(imageUrl) : existing.imageUrl,
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : existing.isAvailable
    };

    products[productIndex] = updatedProduct;
    saveProducts(products);
    res.json(updatedProduct);
  });

  // 4. Delete product (Admin only)
  app.delete("/api/products/:id", requireAdmin, (req, res) => {
    const { id } = req.params;
    const products = loadProducts();
    const filtered = products.filter(p => p.id !== id);

    if (products.length === filtered.length) {
      res.status(404).json({ error: `Product with ID ${id} not found.` });
      return;
    }

    saveProducts(filtered);
    res.json({ success: true, message: `Product ${id} deleted successfully.` });
  });

  // 5. Admin Login
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required." });
      return;
    }

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD_HASH) {
      // Generate a simple secure demo token
      const token = "admin_token_" + Math.random().toString(36).substring(2) + Date.now().toString(36);
      ACTIVE_TOKENS.add(token);
      res.json({
        success: true,
        token,
        user: { id: "admin-1", email: ADMIN_EMAIL }
      });
    } else {
      res.status(401).json({ error: "Invalid email or password." });
    }
  });

  // 6. Admin Logout
  app.post("/api/auth/logout", (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      ACTIVE_TOKENS.delete(token);
    }
    res.json({ success: true });
  });

  // 7. Verify session token
  app.get("/api/auth/session", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ authenticated: false });
      return;
    }
    const token = authHeader.split(" ")[1];
    if (ACTIVE_TOKENS.has(token)) {
      res.json({ authenticated: true, user: { id: "admin-1", email: ADMIN_EMAIL } });
    } else {
      res.status(401).json({ authenticated: false });
    }
  });

  // --- VITE MIDDLEWARE SETUP ---

  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
