const pool = require("../config/db");
const Gift = require("../models/Gift");
const axios = require("axios");

const PRODUCT_SERVICE_URL =
  process.env.PRODUCT_SERVICE_URL || "http://localhost:3002";

/**
 * Fetch all active products from the catalog service.
 */
async function fetchAllProductsFromCatalog() {
  const response = await axios.get(
    `${PRODUCT_SERVICE_URL}/api/v1/products`,
  );
  return response.data;
}

/**
 * Create a gift box with selected products.
 */
async function createGift({ userId, title, items }) {
  if (!userId || !title || !Array.isArray(items) || items.length === 0) {
    throw new Error("INVALID_GIFT_DATA");
  }

  const normalizedItems = items.map((item) => {
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);

    if (
      !item.productId ||
      isNaN(quantity) ||
      quantity <= 0 ||
      isNaN(unitPrice) ||
      unitPrice < 0
    ) {
      throw new Error("INVALID_ITEM_DATA");
    }

    const lineTotal = quantity * unitPrice;
    return {
      productId: item.productId,
      quantity,
      unitPrice,
      lineTotal,
    };
  });

  const totalPrice = normalizedItems.reduce(
    (sum, it) => sum + it.lineTotal,
    0,
  );

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [giftResult] = await connection.execute(
      "INSERT INTO gift_boxes (user_id, title, total_price) VALUES (?, ?, ?)",
      [userId, title, totalPrice],
    );

    const giftBoxId = giftResult.insertId;

    for (const item of normalizedItems) {
      await connection.execute(
        "INSERT INTO gift_box_items (gift_box_id, product_id, quantity, unit_price, line_total) VALUES (?, ?, ?, ?, ?)",
        [
          giftBoxId,
          item.productId,
          item.quantity,
          item.unitPrice,
          item.lineTotal,
        ],
      );
    }

    await connection.commit();

    return {
      id: giftBoxId,
      userId,
      title,
      totalPrice,
      items: normalizedItems,
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

/**
 * Normalize text for simple keyword matching.
 */
function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

/**
 * Check if a product matches at least one keyword using
 * name, category and description.
 */
function productMatchesKeywords(product, keywords) {
  const haystack = [
    product.name,
    product.category,
    product.description,
  ]
    .map(normalizeText)
    .join(" ");

  return keywords.some((keyword) => haystack.includes(normalizeText(keyword)));
}

/**
 * Build a suggested gift box using real products from the catalog.
 */
async function buildSuggestedBox({
  occasion,
  recipientType,
  budget,
  interests,
}) {
  const allProducts = await fetchAllProductsFromCatalog();

  const normalizedOccasion = normalizeText(occasion);
  const normalizedRecipientType = normalizeText(recipientType);
  const normalizedInterests = Array.isArray(interests)
    ? interests.map(normalizeText).filter(Boolean)
    : [];

  const numericBudget = Number(budget) || 0;

  // Map occasion to useful keywords
  const occasionKeywordMap = {
    birthday: ["birthday"],
    anniversary: ["anniversary", "wedding", "romantic"],
    relax: ["relax", "wellness", "self care", "self-care", "tea", "candle"],
    thankyou: ["gift", "relax", "candle", "tea"],
  };

  // Map interests to useful keywords
  const interestKeywordMap = {
    tea: ["tea", "infusion", "herbal"],
    candle: ["candle", "home scent", "diffuser"],
    relax: ["relax", "wellness", "self care", "self-care", "spa"],
  };

  // Light recipient-based hints
  const recipientKeywordMap = {
    partner: ["romantic", "candle", "gift"],
    family: ["tea", "gift", "relax"],
    friend: ["birthday", "gift", "candle", "tea"],
    colleague: ["notebook", "tea", "gift"],
  };

  const occasionKeywords = occasionKeywordMap[normalizedOccasion] || [];
  const interestKeywords = normalizedInterests.flatMap(
    (interest) => interestKeywordMap[interest] || []
  );
  const recipientKeywords = recipientKeywordMap[normalizedRecipientType] || [];

  let candidateProducts = [...allProducts];

  // 1) Filter by occasion first
  if (occasionKeywords.length > 0) {
    const occasionFiltered = candidateProducts.filter((product) =>
      productMatchesKeywords(product, occasionKeywords)
    );

    if (occasionFiltered.length > 0) {
      candidateProducts = occasionFiltered;
    }
  }

  // 2) Then narrow down by interests
  if (interestKeywords.length > 0) {
    const interestFiltered = candidateProducts.filter((product) =>
      productMatchesKeywords(product, interestKeywords)
    );

    if (interestFiltered.length > 0) {
      candidateProducts = interestFiltered;
    }
  }

  // 3) Then optionally bias by recipient type
  if (recipientKeywords.length > 0) {
    const recipientFiltered = candidateProducts.filter((product) =>
      productMatchesKeywords(product, recipientKeywords)
    );

    if (recipientFiltered.length > 0) {
      candidateProducts = recipientFiltered;
    }
  }

  // 4) If nothing remains, fallback to all products
  if (!candidateProducts.length) {
    candidateProducts = [...allProducts];
  }

  // 5) Score products by relevance
  const scoredProducts = candidateProducts
    .map((product) => {
      let score = 0;

      if (
        occasionKeywords.length > 0 &&
        productMatchesKeywords(product, occasionKeywords)
      ) {
        score += 3;
      }

      if (
        interestKeywords.length > 0 &&
        productMatchesKeywords(product, interestKeywords)
      ) {
        score += 2;
      }

      if (
        recipientKeywords.length > 0 &&
        productMatchesKeywords(product, recipientKeywords)
      ) {
        score += 1;
      }

      return {
        ...product,
        _score: score,
      };
    })
    .sort((a, b) => {
      const scoreDiff = b._score - a._score;
      if (scoreDiff !== 0) return scoreDiff;

      return Number(a.price) - Number(b.price);
    });

  // 6) Pick products until budget is reached
  const selected = [];
  let total = 0;

  for (const product of scoredProducts) {
    const price = Number(product.price) || 0;
    if (price <= 0) continue;

    if (total + price <= numericBudget || selected.length === 0) {
      selected.push(product);
      total += price;
    }
  }

  // 7) Safety fallback: pick cheapest if budget is too low
  if (selected.length === 0 && scoredProducts.length > 0) {
    const cheapest = [...scoredProducts].sort(
      (a, b) => Number(a.price) - Number(b.price)
    )[0];

    if (cheapest) {
      selected.push(cheapest);
      total = Number(cheapest.price) || 0;
    }
  }

  // 8) Build title
  const baseTitle = (() => {
    if (normalizedOccasion === "birthday") return "Birthday Gift Box";
    if (normalizedOccasion === "anniversary") return "Anniversary Gift Box";
    if (normalizedOccasion === "relax") return "Relax Gift Box";
    if (normalizedOccasion === "thankyou") return "Thank You Gift Box";
    return "Custom Gift Box";
  })();

  const boxName = `${baseTitle} for ${recipientType}`;

  return {
    boxName,
    totalPrice: Number(total.toFixed(2)),
    products: selected.map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description ?? null,
      price: Number(product.price),
      category: product.category ?? null,
    })),
  };
}

async function getGiftById(id) {
  const gift = await Gift.getGiftBox(id);
  if (!gift) throw new Error("GIFT_NOT_FOUND");

  const items = await Gift.getGiftBoxItems(id);

  return {
    ...gift,
    items,
  };
}

async function getAllGifts() {
  const [rows] = await pool.execute(
    "SELECT * FROM gift_boxes ORDER BY created_at DESC",
  );
  return rows;
}

module.exports = {
  createGift,
  getGiftById,
  getAllGifts,
  buildSuggestedBox,
};