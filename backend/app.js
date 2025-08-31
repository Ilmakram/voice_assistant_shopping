import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// --- Simple health check
app.get("/health", (req, res) => {
  res.json({ ok: true, service: "voice-shopping-assistant-backend" });
});

// --- Very simple NLP: parse add/remove/clear/read/search intents from plain text
// This is a heuristic parser to avoid external LLM dependencies.
function parseCommand(text) {
  const lower = text.toLowerCase().trim();

  const numberMap = { one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10 };
  const quantityRegex = /(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+/;
  const catList = ["produce","dairy","bakery","meat","pantry","frozen","beverages","snacks","household","other"];

  const toNumber = (q) => {
    if (!q) return 1;
    if (numberMap[q]) return numberMap[q];
    const n = parseInt(q, 10);
    return isNaN(n) ? 1 : n;
  };

  const pickCategory = (name) => {
    const n = name.toLowerCase();
    if (/(milk|cheese|yogurt|butter)/.test(n)) return "dairy";
    if (/(apple|banana|orange|tomato|potato|onion|spinach|lettuce|carrot)/.test(n)) return "produce";
    if (/(bread|bun|bagel|croissant|cake)/.test(n)) return "bakery";
    if (/(chicken|beef|mutton|pork|fish|egg)/.test(n)) return "meat";
    if (/(rice|pasta|flour|sugar|salt|oil|spice)/.test(n)) return "pantry";
    if (/(ice cream|frozen|peas|corn)/.test(n)) return "frozen";
    if (/(juice|soda|tea|coffee|water)/.test(n)) return "beverages";
    if (/(chips|cookies|snack|chocolate)/.test(n)) return "snacks";
    if (/(soap|detergent|cleaner|tissue|paper)/.test(n)) return "household";
    return "other";
  };

  // Clear / read
  if (/(clear|empty|reset).*(list)/.test(lower)) {
    return { action: "clear" };
  }
  if (/(read|what.*on.*list|speak|say).*list/.test(lower)) {
    return { action: "read" };
  }

  // Remove e.g. "remove milk", "delete two apples"
  if (/(remove|delete|drop)\s+/.test(lower)) {
    const after = lower.replace(/.*?(remove|delete|drop)\s+/, "");
    const items = after.split(/,|and/).map(s => s.trim()).filter(Boolean).map(raw => {
      const m = raw.match(quantityRegex);
      const qty = m ? toNumber(m[1]) : 1;
      const name = raw.replace(quantityRegex, "").trim();
      return { name, quantity: qty, category: pickCategory(name) };
    });
    return { action: "remove", items };
  }

  // Search e.g. "find organic apples under 100", "search toothpaste below 200"
  if (/(find|search|look\s+for)/.test(lower)) {
    const priceMaxMatch = lower.match(/(under|below|less than)\s+(\d+)/);
    const priceMinMatch = lower.match(/(over|above|more than)\s+(\d+)/);
    const brandMatch = lower.match(/(brand|by)\s+([a-z0-9\- ]+)/);
    const itemMatch = lower.replace(/(find|search|look\s+for)\s+/, "").replace(/(under|below|less than|over|above|more than).*/, "").trim();

    return {
      action: "search",
      search_criteria: {
        item_name: itemMatch || "",
        brand: brandMatch ? brandMatch[2].trim() : "",
        price_max: priceMaxMatch ? Number(priceMaxMatch[2]) : undefined,
        price_min: priceMinMatch ? Number(priceMinMatch[2]) : undefined,
        category: pickCategory(itemMatch || "")
      }
    };
  }

  // Add e.g. "add two apples", "i need milk", "buy 3 breads"
  if (/(add|buy|need|want|put)\s+/.test(lower)) {
    const after = lower.replace(/.*?(add|buy|need|want|put)\s+/, "");
    const parts = after.split(/,|and/).map(s => s.trim()).filter(Boolean);
    const items = parts.map(raw => {
      const m = raw.match(quantityRegex);
      const qty = m ? toNumber(m[1]) : 1;
      const name = raw.replace(quantityRegex, "").trim();
      return { name, quantity: qty, category: pickCategory(name) };
    });
    return { action: "add", items };
  }

  // Fallback: try to guess single item add
  const single = lower.replace(/list|shopping|please|item|items/g, "").trim();
  if (single) {
    return { action: "add", items: [{ name: single, quantity: 1, category: pickCategory(single) }] };
  }

  return { action: "unknown" };
}

app.post("/nlp/parse", (req, res) => {
  const { text } = req.body || {};
  if (!text) return res.status(400).json({ error: "Missing text" });
  const parsed = parseCommand(text);
  res.json(parsed);
});

// Mock search endpoint: returns a handful of items that "match" criteria
app.post("/search", (req, res) => {
  const { item_name = "", brand = "", price_max, price_min, category = "other" } = (req.body?.criteria || {});
  const catalog = [
    { name: "Milk", brand: "Amul", price: 56, size: "1L", category: "dairy" },
    { name: "Curd", brand: "Mother Dairy", price: 30, size: "400g", category: "dairy" },
    { name: "Brown Bread", brand: "Britannia", price: 45, size: "400g", category: "bakery" },
    { name: "Apples", brand: "Shimla", price: 120, size: "1kg", category: "produce" },
    { name: "Bananas", brand: "Local", price: 50, size: "1dozen", category: "produce" },
    { name: "Basmati Rice", brand: "Daawat", price: 180, size: "1kg", category: "pantry" },
    { name: "Toothpaste", brand: "Colgate", price: 95, size: "100g", category: "household" },
    { name: "Potato Chips", brand: "Lays", price: 20, size: "52g", category: "snacks" }
  ];

  const within = (p) => {
    if (price_max != null && p > price_max) return false;
    if (price_min != null && p < price_min) return false;
    return true;
  };

  const q = item_name.toLowerCase();
  const b = brand.toLowerCase().trim();
  const results = catalog.filter(it =>
    (q ? it.name.toLowerCase().includes(q) : true) &&
    (b ? it.brand.toLowerCase().includes(b) : true) &&
    (category ? it.category === category : true) &&
    within(it.price)
  );

  res.json({ items: results });
});

// Seasonal/substitute suggestions (simple mock)
app.get("/suggestions", (req, res) => {
  res.json({
    seasonal: [
      { name: "Mangoes", category: "produce", reason: "In season", price: 120, size: "1kg", brand: "Local" },
      { name: "Corn", category: "produce", reason: "Fresh harvest", price: 40, size: "2 cobs", brand: "Local" }
    ],
    substitutes: [
      { from: "Milk", to: "Almond Milk", category: "dairy" },
      { from: "Sugar", to: "Jaggery", category: "pantry" }
    ]
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
