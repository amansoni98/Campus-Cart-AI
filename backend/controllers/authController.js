import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

// POST /api/auth/register
const registerUser = async (req, res) => {
  const { name, email, password, college, phone } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please fill all required fields');
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('Email already registered');
  }

  const user = await User.create({ name, email, password, college: college || '', phone: phone || '' });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      college: user.college,
      phone: user.phone,
      profileImage: user.profileImage,
      wishlist: user.wishlist,
      token: generateToken(user._id)
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
};

// POST /api/auth/login
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      college: user.college,
      phone: user.phone,
      profileImage: user.profileImage,
      wishlist: user.wishlist,
      token: generateToken(user._id)
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
};

// GET /api/auth/profile
const getProfile = async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist');
  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      college: user.college,
      phone: user.phone,
      profileImage: user.profileImage,
      wishlist: user.wishlist,
      createdAt: user.createdAt
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
};

export { registerUser, loginUser, getProfile };
