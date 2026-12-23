
import { Router } from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

// PLACE ORDER
router.post("/", protect, async (req, res) => {
  const updatedProducts = [];

  try {
    const { items, address } = req.body;

    if (!Array.isArray(items) || !items.length || !address?.trim()) {
      return res.status(400).json({
        message: "Cart items and delivery address are required"
      });
    }

    const normalized = [];
    let total = 0;

    // Step 1: Validate all products
    for (const item of items) {
      if (!mongoose.isValidObjectId(item.productId)) {
        return res.status(400).json({
          message: "Invalid product ID"
        });
      }

      const qty = Number(item.quantity);

      if (!Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({
          message: "Invalid product quantity"
        });
      }

      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          message: "Product not found"
        });
      }

      normalized.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: qty
      });

      total += product.price * qty;
    }

    // Step 2: Reduce stock safely
    for (const item of normalized) {
      const result = await Product.updateOne(
        {
          _id: item.product,
          stock: { $gte: item.quantity }
        },
        {
          $inc: { stock: -item.quantity }
        }
      );

      if (result.modifiedCount !== 1) {
        throw new Error(
          `${item.name} is out of stock or stock has changed`
        );
      }

      updatedProducts.push(item);
    }

    // Step 3: Create order
    const created = await Order.create({
      user: req.user._id,
      items: normalized,
      total,
      address: address.trim()
    });

    res.status(201).json(created);

  } catch (error) {
    console.error("Order Error:", error);

    // Restore stock if order creation fails
    for (const item of updatedProducts) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } }
      );
    }

    res.status(400).json({
      message: error.message || "Unable to place order"
    });
  }
});

// MY ORDERS
router.get("/mine", protect, async (req, res) => {
  res.json(
    await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
  );
});

// ALL ORDERS (ADMIN)
router.get("/", protect, adminOnly, async (req, res) => {
  res.json(
    await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
  );
});

// UPDATE ORDER STATUS (ADMIN)
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  const allowed = [
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
  ];

  if (!allowed.includes(req.body.status)) {
    return res.status(400).json({
      message: "Invalid status"
    });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );

  if (!order) {
    return res.status(404).json({
      message: "Order not found"
    });
  }

  res.json(order);
});

export default router;
