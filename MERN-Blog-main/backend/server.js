import express from "express";
import dotenv from "dotenv";
import connectDB from "./database/db.js";
import userRoute from "./routes/user.route.js";
import blogRoute from "./routes/blog.route.js";
import commentRoute from "./routes/comment.route.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import fetch from "node-fetch"; // ✅ Added for Hugging Face





dotenv.config();

// Initialize express app
const app = express();
const PORT = process.env.PORT || 5001;

// Connect to MongoDB
connectDB();

// Middlewares

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: [
      "https://mern-blog-ha28.onrender.com",
      "http://localhost:5174",
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

const __dirname = path.resolve();

/* -------------------------------------------------------------------------- */
/* 🧠 Replace OpenAI route with Hugging Face API                              */
/* -------------------------------------------------------------------------- */


app.post("/api/generate", async (req, res) => {
  const { title } = req.body;

  if (!title) return res.status(400).json({ error: "Title is required" });

  // Models to try (first one preferred). Swap or reorder as desired.
  const models = [
    "tiiuae/falcon-7b-instruct",
    "mistralai/Mistral-7B-Instruct-v0.2",
    // add more HF model IDs here if you like
  ];

  const prompt = `Write a detailed, SEO-friendly blog post about "${title}".
Include a catchy introduction, structured sections, and a conclusion.`;

  // Helper to call HF model and return parsed text or throw with info
  async function callHFModel(modelId) {
    const url = `https://router.huggingface.co/hf-inference/models/${modelId}`;
    const payload = {
      inputs: prompt,
      parameters: {
        max_new_tokens: 700,
        temperature: 0.7,
        // you can add other params supported by the model
      },
    };

    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.HF_API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    const text = await resp.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      // Non-json reply (rare) — return raw text
      throw { type: "non-json", status: resp.status, raw: text };
    }

    // Log full response for debugging
    console.log(`HF model ${modelId} status=${resp.status}`, JSON.stringify(data).slice(0, 2000));

    // If HF returned an error message
    if (!resp.ok || data.error) {
      throw { type: "hf-error", status: resp.status, body: data };
    }

    // Common output formats:
    // 1) [{ generated_text: "..." }, ...]
    // 2) { generated_text: "..." }
    // 3) some models: { text: "..." } or array with {generated_text}
    if (Array.isArray(data) && data.length > 0) {
      const item = data[0];
      if (item && typeof item === "object") {
        if (item.generated_text && item.generated_text.trim() !== "") return item.generated_text;
        if (item.text && item.text.trim() !== "") return item.text;
        // fallback: return first non-empty string field
        for (const key of Object.keys(item)) {
          if (typeof item[key] === "string" && item[key].trim() !== "") return item[key];
        }
      }
      throw { type: "empty", body: data };
    } else if (data && typeof data === "object") {
      if (data.generated_text && data.generated_text.trim() !== "") return data.generated_text;
      if (data.text && data.text.trim() !== "") return data.text;
    } else if (typeof data === "string" && data.trim() !== "") {
      return data;
    }

    // Unknown format: throw the full response so we can inspect
    throw { type: "unknown-format", status: resp.status, body: data };
  }

  // Try models in order, return first success
  let lastError = null;
  for (const model of models) {
    try {
      const aiContent = await callHFModel(model);

      // simple guard: ensure non-empty
      if (!aiContent || aiContent.trim().length === 0) {
        lastError = { message: "Empty content returned", model, data: null };
        continue;
      }

      return res.status(200).json({ content: aiContent });
    } catch (err) {
      // Save last error and continue to next model
      console.error("Hugging Face error for model", model, err);
      lastError = { model, err };
    }
  }

  // If we got here: no model produced usable content
  // Return useful debug info (but avoid exposing secrets)
  return res.status(502).json({
    error: "AI content not generated. All models failed.",
    details: (() => {
      try {
        return {
          attemptedModels: models,
          lastError: lastError,
        };
      } catch (e) {
        return { attemptedModels: models, lastError: "unable to stringify error" };
      }
    })(),
  });
});
/* -------------------------------------------------------------------------- */

app.use("/api/v1/user", userRoute);
app.use("/api/v1/blog", blogRoute);
app.use("/api/v1/comment", commentRoute);



// Serve frontend in production
app.use(express.static(path.join(__dirname, "/frontend/dist")));
app.get("*", (_, res) => {
  res.sendFile(path.resolve(__dirname, "frontend", "dist", "index.html"));
});

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
