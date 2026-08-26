const express = require("express");
const Product = require("../models/Product");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

const router = express.Router();

// Allowed sort options mapped to mongoose sort objects
const SORT_MAP = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  name_asc: { name: 1 },
  name_desc: { name: -1 },
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  stock_asc: { stock: 1 },
  stock_desc: { stock: -1 },
};

// GET /api/products?sort=price_asc&category=shoes&search=nike
// Public listing (any logged-in user or admin). Supports SORTING.
router.get("/", verifyToken, async (req, res) => {
  try {
    const { sort, category, search } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (search) filter.name = { $regex: search, $options: "i" };

    const sortOption = SORT_MAP[sort] || { createdAt: -1 };

    const products = await Product.find(filter).sort(sortOption);
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET single product
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/products - ADD product (admin only)
router.post("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { name, description, price, category, stock, image } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ message: "name and price are required." });
    }

    const product = await Product.create({
      name,
      description,
      price,
      category,
      stock,
      image,
      createdBy: req.user.id,
    });

    res.status(201).json({ message: "Product created.", product });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/products/:id - UPDATE product (admin only)
router.put("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const updates = (({ name, description, price, category, stock, image }) => ({
      name,
      description,
      price,
      category,
      stock,
      image,
    }))(req.body);

    // Remove undefined fields so we don't overwrite with undefined
    Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json({ message: "Product updated.", product });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/products/:id - DELETE product (admin only)
router.delete("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json({ message: "Product deleted.", product });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
