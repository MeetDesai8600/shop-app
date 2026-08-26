const express = require("express");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

// Helper: build a cart response with populated products + computed total price
async function buildCartResponse(userId) {
  const cart = await Cart.findOne({ user: userId }).populate("items.product");

  if (!cart) {
    return { items: [], totalItems: 0, totalPrice: 0 };
  }

  // Filter out items whose product may have been deleted
  const validItems = cart.items.filter((item) => item.product);

  const itemsWithSubtotal = validItems.map((item) => ({
    product: item.product,
    quantity: item.quantity,
    subtotal: Number((item.product.price * item.quantity).toFixed(2)),
  }));

  const totalItems = itemsWithSubtotal.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = Number(
    itemsWithSubtotal.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2)
  );

  return { items: itemsWithSubtotal, totalItems, totalPrice };
}

// GET /api/cart - view cart with TOTAL PRICE
router.get("/", verifyToken, async (req, res) => {
  try {
    const result = await buildCartResponse(req.user.id);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/cart/add - ADD TO CART { productId, quantity }
router.post("/add", verifyToken, async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const qty = Number(quantity) > 0 ? Number(quantity) : 1;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found." });

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [{ product: productId, quantity: qty }] });
    } else {
      const existingItem = cart.items.find((i) => i.product.toString() === productId);
      if (existingItem) {
        existingItem.quantity += qty;
      } else {
        cart.items.push({ product: productId, quantity: qty });
      }
      await cart.save();
    }

    const result = await buildCartResponse(req.user.id);
    res.status(200).json({ message: "Added to cart.", ...result });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/cart/:productId - update quantity of an item
router.put("/:productId", verifyToken, async (req, res) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: "quantity must be at least 1." });
    }

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ message: "Cart not found." });

    const item = cart.items.find((i) => i.product.toString() === req.params.productId);
    if (!item) return res.status(404).json({ message: "Item not in cart." });

    item.quantity = quantity;
    await cart.save();

    const result = await buildCartResponse(req.user.id);
    res.json({ message: "Cart updated.", ...result });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/cart/:productId - remove one item from cart
router.delete("/:productId", verifyToken, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ message: "Cart not found." });

    cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
    await cart.save();

    const result = await buildCartResponse(req.user.id);
    res.json({ message: "Item removed from cart.", ...result });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/cart - clear entire cart
router.delete("/", verifyToken, async (req, res) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user.id }, { items: [] }, { upsert: true });
    res.json({ message: "Cart cleared.", items: [], totalItems: 0, totalPrice: 0 });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
