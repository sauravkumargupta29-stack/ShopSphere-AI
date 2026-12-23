import { Router } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import Product from "../models/Product.js";
const router = Router();
router.post("/assistant", async (req, res) => {
  try {
    const question = String(req.body.message || "").trim();
    if (!question) return res.status(400).json({ message: "Enter a question" });
    const products = await Product.find().limit(40).select("name price category description stock");
    if (!process.env.GEMINI_API_KEY)
      return res.json({ reply: "AI assistant setup pending. Add GEMINI_API_KEY to server/.env. You can still browse and search the catalogue.", products: products.slice(0, 5) });
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `You are ShopSphere's shopping assistant. Only recommend from this catalogue. Be concise and honest. Catalogue: ${JSON.stringify(products)}. Customer: ${question}`;
    const result = await model.generateContent(prompt);
    res.json({ reply: result.response.text() });
  } catch (e) { res.status(500).json({ message: "Assistant unavailable", detail: e.message }); }
});
export default router;
