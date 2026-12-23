import { Router } from "express";
import Product from "../models/Product.js";
import { protect, adminOnly } from "../middleware/auth.js";
const router = Router();
router.get("/", async (req, res) => {
  try {
    const { q, category } = req.query;
    const filter = {};
    if (q) filter.name = { $regex: q, $options: "i" };
    if (category && category !== "All") filter.category = category;
    res.json(await Product.find(filter).sort({ createdAt: -1 }));
  } catch (e) { res.status(500).json({ message: e.message }); }
});
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { name, price } = req.body;
    if (!name || !Number.isFinite(Number(price)) || Number(price) < 0)
      return res.status(400).json({ message: "Valid product name and price required" });
    res.status(201).json(await Product.create(req.body));
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (e) { res.status(400).json({ message: e.message }); }
});
export default router;
