import nlp from 'compromise';

// keywords mapped to categories
const categoryKeywords = {
  'Books': ['book', 'textbook', 'novel', 'guide', 'reference', 'ncert', 'rd sharma', 'hc verma', 'physics', 'chemistry', 'biology', 'math', 'literature', 'read', 'author', 'edition', 'paperback', 'hardcover'],
  'Electronics': ['laptop', 'phone', 'mobile', 'charger', 'cable', 'earphone', 'headphone', 'speaker', 'calculator', 'tablet', 'ipad', 'keyboard', 'mouse', 'monitor', 'printer', 'camera', 'usb', 'hard disk', 'pendrive', 'wifi', 'router', 'electronic'],
  'Hostel Items': ['mattress', 'pillow', 'blanket', 'bedsheet', 'bucket', 'mug', 'room', 'hostel', 'utensil', 'plate', 'cup', 'bottle', 'water bottle', 'lock', 'hanger', 'laundry', 'towel', 'mirror', 'lamp', 'extension board'],
  'Notes': ['notes', 'handwritten', 'solved', 'assignment', 'paper', 'exam', 'question', 'answer', 'study material', 'module', 'pdf', 'semester', 'syllabus', 'unit'],
  'Furniture': ['chair', 'table', 'desk', 'shelf', 'rack', 'cupboard', 'almirah', 'sofa', 'bench', 'stool', 'drawer', 'furniture', 'wooden'],
  'Gaming Accessories': ['game', 'gaming', 'joystick', 'controller', 'ps4', 'ps5', 'xbox', 'console', 'cd', 'dvd', 'gamepad', 'steering wheel', 'vr', 'headset', 'rgb', 'mechanical keyboard']
};

const detectCategory = (title, description, aiCaption) => {
  const text = `${title} ${description} ${aiCaption}`.toLowerCase();

  // use compromise for basic NLP
  const doc = nlp(text);
  const words = doc.terms().out('array');

  let scores = {};

  for (let [cat, keywords] of Object.entries(categoryKeywords)) {
    scores[cat] = 0;
    for (let kw of keywords) {
      if (text.includes(kw)) {
        // longer keyword match = more points
        scores[cat] += kw.split(' ').length;
      }
    }
  }

  // find highest score
  let bestCategory = 'Other';
  let highScore = 0;

  for (let [cat, score] of Object.entries(scores)) {
    if (score > highScore) {
      highScore = score;
      bestCategory = cat;
    }
  }

  return bestCategory;
};

export { detectCategory };
