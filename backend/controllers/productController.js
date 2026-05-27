import Product from '../models/Product.js';
import User from '../models/User.js';
import generateProductAI from '../utils/geminiService.js';
import { generateAIDetails } from '../utils/imageCaption.js';

// spam detection helper
const checkSpam = (title, description, price, category) => {
  const spamKeywords = ['free iphone', 'guaranteed', '100% original', 'brand new seal', 'money back', 'limited offer', 'act now', 'urgent sale', 'fake'];
  const text = `${title} ${description}`.toLowerCase();

  for (let kw of spamKeywords) {
    if (text.includes(kw)) {
      return { isSpam: true, reason: `Suspicious keyword detected: "${kw}"` };
    }
  }

  // suspiciously low price check
  const minPrices = {
    'Electronics': 100,
    'Books': 10,
    'Hostel Items': 20,
    'Notes': 5,
    'Furniture': 50,
    'Gaming Accessories': 100,
    'Other': 10
  };

  if (price < (minPrices[category] || 10)) {
    return { isSpam: true, reason: 'Price seems suspiciously low' };
  }

  return { isSpam: false, reason: '' };
};

// POST /api/products
const createProduct = async (req, res) => {
  const { title, description, category, condition, price } = req.body;

  // only price + condition are truly required upfront; title/desc can come from AI
  if (!condition || !price) {
    res.status(400);
    throw new Error('Please fill all required fields');
  }

  // ── collect uploaded image URLs ──────────────────────────────────────────
  let images = [];
  if (req.files && req.files.length > 0) {
    images = req.files.map(f => f.path || f.location || `/uploads/${f.filename}`);
  }

  // ── run AI on first image ────────────────────────────────────────────────
  let aiCaption = '';
  let suggestedTitle = '';
  let suggestedDescription = '';
  let suggestedCategory = 'Other';

  if (images.length > 0) {
    const aiResult = await generateAIDetails(images[0], title || '', condition);
    aiCaption          = aiResult.aiCaption;
    suggestedTitle     = aiResult.suggestedTitle;
    suggestedDescription = aiResult.suggestedDescription;
    suggestedCategory  = aiResult.suggestedCategory;
  }

  // ── resolve final field values ────────────────────────────────────────────
  // user-provided values take priority; AI fills gaps
  const finalTitle       = (title && title.trim().length > 2) ? title.trim() : (suggestedTitle || 'Untitled Product');
  const finalDescription = (description && description.trim().length > 5) ? description.trim() : (suggestedDescription || '');

  // category: user pick > AI suggestion > NLP from text
// ── GEMINI AI ─────────────────────────────────────────────

const aiData = await generateProductAI({
  title: finalTitle,
  description: finalDescription,
  condition,
});

const aiEnhancedTitle =
  aiData.title || finalTitle;

const aiEnhancedDescription =
  aiData.description || finalDescription;

const finalCategory =
  aiData.category || "Other";

const predictedPrice =
  aiData.fairPrice || parseFloat(price);

  // ── spam check ────────────────────────────────────────────────────────────
  const spamCheck = checkSpam(finalTitle, finalDescription, parseFloat(price), finalCategory);

  const product = await Product.create({
  title: aiEnhancedTitle,
  description: aiEnhancedDescription,
  originalDescription: description,
    category: finalCategory,
    condition,
    price: parseFloat(price),
    predictedPrice,
    images,
    aiCaption,
    seller: req.user._id,
    isSpam: spamCheck.isSpam,
    spamReason: spamCheck.reason,
  });

  const populated = await product.populate('seller', 'name email college phone');
  res.status(201).json(populated);
};

// GET /api/products
const getProducts = async (req, res) => {
  const { category, condition, search, page = 1, limit = 12 } = req.query;

  let filter = { isSpam: false, isSold: false };

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (condition && condition !== 'All') {
    filter.condition = condition;
  }

  // basic text search
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { aiCaption: { $regex: search, $options: 'i' } }
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('seller', 'name email college phone')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  res.json({
    products,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit))
  });
};

// GET /api/products/:id
const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id).populate('seller', 'name email college profileImage phone');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // get related products (same category, excluding current)
  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isSpam: false,
    isSold: false
  })
    .populate('seller', 'name email phone')
    .limit(4);

  res.json({ product, related });
};

// PUT /api/products/:id
const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  if (product.seller.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to edit this product');
  }

  const { title, description, category, condition, price, isSold } = req.body;

  product.title = title || product.title;
  product.description = description || product.description;
  product.category = category || product.category;
  product.condition = condition || product.condition;
  product.price = price ? parseFloat(price) : product.price;
  if (isSold !== undefined) product.isSold = isSold;

  if (req.files && req.files.length > 0) {
    const newImages = req.files.map(f => f.path || f.location || `/uploads/${f.filename}`);
    product.images = [...product.images, ...newImages];
  }

  const updated = await product.save();

const populated = await updated.populate(
  'seller',
  'name email college phone profileImage'
);

res.json(populated);
};

// DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  if (product.seller.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this product');
  }

  await product.deleteOne();
  res.json({ message: 'Product deleted' });
};

// POST /api/products/wishlist/:id
const toggleWishlist = async (req, res) => {
  const user = await User.findById(req.user._id);
  const productId = req.params.id;

  const index = user.wishlist.indexOf(productId);

  if (index === -1) {
    user.wishlist.push(productId);
    await user.save();
    res.json({ message: 'Added to wishlist', wishlist: user.wishlist });
  } else {
    user.wishlist.splice(index, 1);
    await user.save();
    res.json({ message: 'Removed from wishlist', wishlist: user.wishlist });
  }
};

// GET /api/products/my - get user's own listings
const getMyProducts = async (req, res) => {
  const products = await Product.find({ seller: req.user._id }).sort({ createdAt: -1 });
  res.json(products);
};

export { createProduct, getProducts, getProductById, updateProduct, deleteProduct, toggleWishlist, getMyProducts };
