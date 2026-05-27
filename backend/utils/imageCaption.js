import fetch from 'node-fetch';
import fs from 'fs';

// ─── keyword maps for category detection from caption ───────────────────────
const categoryKeywords = {
  'Books': ['book', 'textbook', 'novel', 'guide', 'pages', 'cover', 'reading', 'literature', 'ncert', 'notebook'],
  'Electronics': ['laptop', 'phone', 'mobile', 'calculator', 'camera', 'keyboard', 'mouse', 'monitor', 'tablet', 'cable', 'charger', 'earphone', 'headphone', 'speaker', 'electronic', 'device', 'screen', 'computer'],
  'Hostel Items': ['bottle', 'bucket', 'pillow', 'blanket', 'plate', 'cup', 'mug', 'lamp', 'lock', 'mattress', 'towel', 'hanger'],
  'Notes': ['notes', 'paper', 'sheet', 'handwritten', 'assignment', 'diagram', 'chart'],
  'Furniture': ['chair', 'table', 'desk', 'shelf', 'rack', 'drawer', 'stool', 'wooden', 'furniture'],
  'Gaming Accessories': ['controller', 'joystick', 'gamepad', 'console', 'gaming', 'headset', 'rgb', 'xbox', 'playstation'],
};

// ─── detect category from raw caption text ──────────────────────────────────
const detectCategoryFromCaption = (caption) => {
  if (!caption) return 'Other';
  const lower = caption.toLowerCase();
  let best = 'Other';
  let highScore = 0;

  for (const [cat, words] of Object.entries(categoryKeywords)) {
    let score = 0;
    for (const w of words) {
      if (lower.includes(w)) score += w.split(' ').length;
    }
    if (score > highScore) {
      highScore = score;
      best = cat;
    }
  }
  return best;
};

// ─── clean up raw BLIP output into a proper title ───────────────────────────
const cleanCaption = (raw) => {
  if (!raw) return '';

  let text = raw.trim();

  // remove common BLIP artifacts
  text = text
    .replace(/^a\s+/i, '')           // "a laptop on a table" → "laptop on a table"
    .replace(/^an\s+/i, '')
    .replace(/^there is\s+/i, '')
    .replace(/^this is\s+/i, '')
    .replace(/\s+on (a|the) (white|wooden|black|table|floor|desk|surface|background).*/i, '')
    .replace(/\s+in (a|the) (room|bag|box|case).*/i, '')
    .trim();

  // capitalise first letter
  text = text.charAt(0).toUpperCase() + text.slice(1);

  // limit length — titles should not be a paragraph
  if (text.length > 60) text = text.substring(0, 60).trim();

  return text;
};

// ─── build marketplace-friendly title from cleaned caption ──────────────────
const buildTitle = (cleanedCaption, userTitle) => {
  // if user already wrote a decent title, keep it
  if (userTitle && userTitle.trim().length > 5) return userTitle.trim();
  if (!cleanedCaption) return '';

  const lower = cleanedCaption.toLowerCase();

  // try to detect common product types and format nicely
  if (lower.includes('calculator')) return 'Scientific Calculator – Good Condition';
  if (lower.includes('laptop')) return 'Laptop – Used, Good Condition';
  if (lower.includes('phone') || lower.includes('mobile')) return 'Smartphone – Used, Good Condition';
  if (lower.includes('book')) return 'Textbook / Book – Good Condition';
  if (lower.includes('chair')) return 'Study Chair – Used';
  if (lower.includes('headphone') || lower.includes('earphone')) return 'Headphones / Earphones – Used';
  if (lower.includes('keyboard')) return 'Keyboard – Good Condition';
  if (lower.includes('mouse')) return 'Computer Mouse – Good Condition';
  if (lower.includes('bottle')) return 'Water Bottle – Good Condition';
  if (lower.includes('controller') || lower.includes('gamepad')) return 'Gaming Controller – Used';
  if (lower.includes('speaker')) return 'Bluetooth Speaker – Good Condition';

  // default: just use the cleaned caption as title
  return cleanedCaption;
};

// ─── build a short product description from the caption ─────────────────────
const buildDescription = (cleanedCaption, category, condition) => {
  if (!cleanedCaption) return '';
  const cond = condition || 'good';
  const cat = category || 'product';
  return `${cleanedCaption}. This ${cat.toLowerCase()} is in ${cond.toLowerCase()} condition. Selling as no longer needed. Ideal for college students.`;
};

// ─── main export ─────────────────────────────────────────────────────────────
const generateAIDetails = async (imagePathOrUrl, userTitle = '', userCondition = '') => {
  const fallback = { aiCaption: '', suggestedTitle: '', suggestedDescription: '', suggestedCategory: 'Other' };

  try {
    const HF_TOKEN = process.env.HUGGINGFACE_TOKEN;

    if (!HF_TOKEN) {
      console.log('[imageCaption] No HuggingFace token set, skipping AI caption.');
      return fallback;
    }

    if (!imagePathOrUrl) {
      console.log('[imageCaption] No image provided.');
      return fallback;
    }

    // ── load image bytes ───────────────────────────────────────────────────
    let imageData;
    try {
      if (typeof imagePathOrUrl === 'string' && imagePathOrUrl.startsWith('http')) {
        const imgRes = await fetch(imagePathOrUrl, { timeout: 10000 });
        if (!imgRes.ok) throw new Error(`Image fetch failed: ${imgRes.status}`);
        imageData = await imgRes.buffer();
      } else {
        if (!fs.existsSync(imagePathOrUrl)) throw new Error('Local image file not found');
        imageData = fs.readFileSync(imagePathOrUrl);
      }
    } catch (imgErr) {
      console.error('[imageCaption] Could not load image:', imgErr.message);
      return fallback;
    }

    // ── call HuggingFace BLIP ──────────────────────────────────────────────
    let rawCaption = '';
    try {
      const hfResponse = await fetch(
        'https://api-inference.huggingface.co/models/Salesforce/blip-image-captioning-base',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${HF_TOKEN}`,
            'Content-Type': 'application/octet-stream',
          },
          body: imageData,
          timeout: 15000,
        }
      );

      if (!hfResponse.ok) {
        const errText = await hfResponse.text();
        console.error(`[imageCaption] HuggingFace error ${hfResponse.status}:`, errText);
        return fallback;
      }

      const hfResult = await hfResponse.json();

      // BLIP returns: [{ generated_text: "..." }]
      if (Array.isArray(hfResult) && hfResult[0]?.generated_text) {
        rawCaption = hfResult[0].generated_text;
      } else if (hfResult?.error) {
        // model is loading — common on free tier
        console.warn('[imageCaption] HuggingFace model loading:', hfResult.error);
        return fallback;
      }
    } catch (hfErr) {
      console.error('[imageCaption] HuggingFace API call failed:', hfErr.message);
      return fallback;
    }

    if (!rawCaption) return fallback;

    // ── process the raw caption ────────────────────────────────────────────
    const cleaned = cleanCaption(rawCaption);
    const suggestedCategory = detectCategoryFromCaption(cleaned);
    const suggestedTitle = buildTitle(cleaned, userTitle);
    const suggestedDescription = buildDescription(cleaned, suggestedCategory, userCondition);

    return {
      aiCaption: cleaned,
      suggestedTitle,
      suggestedDescription,
      suggestedCategory,
    };
  } catch (err) {
    console.error('[imageCaption] Unexpected error:', err.message);
    return fallback;
  }
};

// keep old export name for backward compat, plus new detailed export
const generateImageCaption = async (imagePathOrUrl) => {
  const result = await generateAIDetails(imagePathOrUrl);
  return result.aiCaption;
};

export { generateAIDetails, generateImageCaption };
