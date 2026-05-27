import Product from '../models/Product.js';


// simple price predictor based on category averages and condition
const conditionMultiplier = {
  'Like New': 0.85,
  'Good': 0.65,
  'Fair': 0.45,
  'Poor': 0.25
};

// rough base prices per category (in INR, typical college market)
const categoryBasePrices = {
  'Books': 300,
  'Electronics': 2000,
  'Hostel Items': 500,
  'Notes': 80,
  'Furniture': 1500,
  'Gaming Accessories': 1200,
  'Other': 400
};

const predictFairPrice = async (category, condition, userPrice) => {
  try {
    // get average price of similar products from db
    const similarProducts = await Product.find({
      category: category,
      isSpam: false,
      price: { $gte: userPrice * 0.2, $lte: userPrice * 5 } // Avoids mixing cheap items (calculators) with expensive ones (laptops)
    }).select('price condition').limit(50);

    let avgMarketPrice;

    if (similarProducts.length > 0) {
      let totalNormalizedPrice = 0;
      let validCount = 0;
      similarProducts.forEach(p => {
        const pMultiplier = conditionMultiplier[p.condition] || 0.6;
        // Normalize price to "brand new" equivalent before averaging
        totalNormalizedPrice += p.price / pMultiplier;
        validCount++;
      });
      if (validCount > 0) {
        avgMarketPrice = totalNormalizedPrice / validCount;
      }
    } else {
      // Fallback: If no similar items found, avoid using a skewed category average
      const impliedBase = userPrice / (conditionMultiplier[condition] || 0.6);
      const categoryBase = categoryBasePrices[category] || 400;

      // Trust user's price if the generic category base is drastically different
      if (categoryBase > impliedBase * 3 || categoryBase < impliedBase / 3) {
        avgMarketPrice = impliedBase;
      } else {
        avgMarketPrice = categoryBase;
      }
    }

    const multiplier = conditionMultiplier[condition] || 0.6;
    const predicted = Math.round(avgMarketPrice * multiplier);

    // also factor in user's price a little
    const blended = Math.round((predicted * 0.7) + (userPrice * 0.3));

    return Math.min(blended, userPrice);
  } catch (err) {
    console.error('Price prediction error:', err.message);
    // fallback calculation
    const multiplier = conditionMultiplier[condition] || 0.6;
    return Math.round(userPrice * multiplier);
  }
};

export { predictFairPrice };
