import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  originalDescription: {
  type: String,
  default: ''
},
  category: {
    type: String,
    required: true,
    enum: ['Books', 'Electronics', 'Hostel Items', 'Notes', 'Furniture', 'Gaming Accessories', 'Other']
  },
  condition: {
    type: String,
    required: true,
    enum: ['Like New', 'Good', 'Fair', 'Poor']
  },
  price: {
    type: Number,
    required: true
  },
  predictedPrice: {
    type: Number,
    default: 0
  },
  images: [{
    type: String
  }],
  aiCaption: {
    type: String,
    default: ''
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isSpam: {
    type: Boolean,
    default: false
  },
  spamReason: {
    type: String,
    default: ''
  },
  isSold: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

export default Product;
