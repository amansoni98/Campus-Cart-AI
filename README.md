# 🛒 CampusCart AI — AI-Powered Marketplace for College Students

A full-stack MERN marketplace platform where college students can buy and sell used products like books, electronics, notes, hostel items, and more — with AI-powered features built in.

---

## 🚀 Features

- **JWT Authentication** — Register, Login, Protected Routes
- **Product Listings** — Add, Edit, Delete, Browse products
- **Multiple Image Upload** — Up to 5 images per product via Cloudinary
- **🤖 AI Image Captioning** — Auto-generates product title from uploaded image using HuggingFace BLIP
- **💡 Fair Price Prediction** — Suggests a fair price based on category, condition, and market average
- **🏷️ Smart Category Detection** — Auto-detects category from title/description using NLP (compromise.js)
- **🔍 Fuzzy Search** — Typo-tolerant search using Fuse.js
- **❤️ Wishlist System** — Save and manage products you're interested in
- **🚫 Spam Detection** — Flags suspicious listings automatically
- **🌙☀️ Dark/Light Theme Toggle** — Theme persists across sessions via localStorage
- **📱 Responsive UI** — Works on mobile and desktop

---

## 🗂️ Project Structure

```
CampusCart-AI/
├── frontend/           # React + Vite + Tailwind CSS
│   └── src/
│       ├── components/ # Navbar, Sidebar, ProductCard, SearchBar, etc.
│       ├── pages/      # Dashboard, AddProduct, ProductDetails, Wishlist, Profile
│       ├── context/    # AuthContext, ThemeContext
│       ├── services/   # API calls (authService, productService)
│       └── utils/      # formatPrice
│
├── backend/            # Node.js + Express
│   ├── controllers/    # authController, productController
│   ├── middleware/     # authMiddleware, errorMiddleware
│   ├── models/         # User, Product (Mongoose)
│   ├── routes/         # authRoutes, productRoutes
│   └── utils/          # generateToken, imageCaption, fairPrice, smartCategory
│
└── README.md
```

---

## ⚙️ Tech Stack

| Layer       | Technology                              |
|-------------|----------------------------------------|
| Frontend    | React.js (Vite), Tailwind CSS, Axios   |
| Backend     | Node.js, Express.js                    |
| Database    | MongoDB Atlas + Mongoose               |
| Auth        | JWT + bcryptjs                         |
| Images      | Multer + Cloudinary                    |
| AI/NLP      | HuggingFace BLIP, Fuse.js, compromise  |
| Deployment  | Vercel (frontend), Render (backend)    |

---

## 🛠️ Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free)
- Cloudinary account (free)
- HuggingFace account (free token)

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/campuscart-ai.git
cd campuscart-ai
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Fill in your .env values (see below)
npm install
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
# create a .env file:
echo "VITE_API_URL=http://localhost:5000/api" > .env
npm install
npm run dev
```

### 4. Open in browser
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

---

## 🔐 Environment Variables

### Backend `.env`
```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/campuscart
JWT_SECRET=your_secret_key_here
FRONTEND_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

HUGGINGFACE_TOKEN=hf_your_token_here
NODE_ENV=development
```

### Frontend `.env`
```
VITE_API_URL=http://localhost:5000/api
```

---

## 📡 API Routes

### Auth
| Method | Route                  | Description       | Auth |
|--------|------------------------|-------------------|------|
| POST   | /api/auth/register     | Register user     | ❌   |
| POST   | /api/auth/login        | Login user        | ❌   |
| GET    | /api/auth/profile      | Get user profile  | ✅   |

### Products
| Method | Route                        | Description           | Auth |
|--------|------------------------------|-----------------------|------|
| GET    | /api/products                | Get all products      | ❌   |
| POST   | /api/products                | Create product        | ✅   |
| GET    | /api/products/:id            | Get product by ID     | ❌   |
| PUT    | /api/products/:id            | Update product        | ✅   |
| DELETE | /api/products/:id            | Delete product        | ✅   |
| GET    | /api/products/my             | Get my listings       | ✅   |
| POST   | /api/products/wishlist/:id   | Toggle wishlist       | ✅   |

---

## 🤖 AI Features Explained

### 1. Image Caption (HuggingFace BLIP)
When a product image is uploaded, the BLIP model analyzes it and generates a descriptive caption. Example:
- Image: Calculator photo
- Caption: "A casio scientific calculator on a white surface - Good Condition"

### 2. Fair Price Prediction
Calculates a suggested price using:
- Average price of similar products in the database
- Condition multiplier (Like New = 85%, Good = 65%, Fair = 45%, Poor = 25%)
- Blend of market average and user's asked price

### 3. Smart Category Detection
Uses the `compromise` NLP library to tokenize the title + description + AI caption and match against a keyword map for each category.

### 4. Spam Detection
Checks for:
- Known spam keywords ("guaranteed", "100% original", "act now", etc.)
- Suspiciously low prices for a category

---

## 🌙 Theme Toggle

- Default theme is **dark mode**
- Click the ☀️/🌙 button in the navbar to toggle
- Selected theme is stored in `localStorage` and persists on refresh
- Uses Tailwind CSS `dark:` classes throughout

---

## 🚀 Deployment

### Deploy Backend to Render
1. Push backend code to GitHub
2. Go to render.com → New Web Service
3. Connect your GitHub repo
4. Set **Root Directory** to `backend`
5. Set **Build Command**: `npm install`
6. Set **Start Command**: `node server.js`
7. Add all environment variables from `.env`

### Deploy Frontend to Vercel
1. Go to vercel.com → New Project
2. Connect your GitHub repo
3. Set **Root Directory** to `frontend`
4. Set **Build Command**: `npm run build`
5. Set **Output Directory**: `dist`
6. Add environment variable:
   - `VITE_API_URL` = `https://your-render-backend-url.onrender.com/api`

### MongoDB Atlas
1. Create a free cluster at mongodb.com/atlas
2. Create a database user
3. Whitelist all IPs (0.0.0.0/0) for Render compatibility
4. Copy the connection string to your backend `.env`

---

## 📝 Resume Description

> **CampusCart AI** — Full-Stack MERN Marketplace | React, Node.js, MongoDB, Tailwind CSS
>
> Built a campus-specific second-hand marketplace with AI-powered features including automatic image captioning (HuggingFace BLIP API), fair price prediction using market data, and smart category detection using NLP (compromise.js). Implemented fuzzy search with Fuse.js, JWT authentication, Cloudinary image uploads, spam detection, wishlist system, and a dark/light theme toggle. Deployed frontend on Vercel and backend on Render.

---

## 💻 GitHub Description

> AI-powered second-hand marketplace for college students built with MERN stack. Features include HuggingFace image captioning, fair price prediction, smart category detection, fuzzy search, JWT auth, Cloudinary uploads, wishlist, spam detection, and dark/light theme. Deployed on Vercel + Render.

---

## 🎓 Viva Questions & Answers

**Q1. What is the MERN stack?**
> MERN stands for MongoDB, Express.js, React.js, Node.js. It's a full-stack JavaScript framework where MongoDB is the NoSQL database, Express handles backend routing, React builds the frontend UI, and Node.js is the runtime environment.

**Q2. What is JWT and why did you use it?**
> JWT (JSON Web Token) is a stateless authentication mechanism. When a user logs in, the server generates a signed token containing the user's ID. The client stores this token and sends it with every protected API request in the `Authorization` header. The server verifies the token without needing to query the database for every request.

**Q3. How does the AI image captioning work?**
> I used the HuggingFace Inference API with the Salesforce BLIP (Bootstrapped Language-Image Pre-training) model. When a user uploads an image, the backend reads the image file, sends it as binary data to the HuggingFace API endpoint, and receives a natural language description of the image, which is stored as `aiCaption` in the database.

**Q4. How does Fuse.js help with search?**
> Fuse.js is a lightweight fuzzy-search library. Unlike exact string matching, it uses a weighted scoring algorithm that tolerates typos and partial matches. For example, searching "calcltr" would still find "Calculator" because Fuse.js compares character patterns rather than exact strings.

**Q5. What is the fair price prediction based on?**
> It fetches the average price of all products in the same category from the database. It then multiplies that average by a condition factor (Like New = 85%, Good = 65%, etc.) and blends that with the user's asking price at a 70/30 ratio to arrive at a suggested fair price.

**Q6. How did you implement the dark mode?**
> I created a `ThemeContext` using React Context API. The selected theme is stored in `localStorage` so it persists across sessions. Using Tailwind's `darkMode: 'class'` configuration, I toggle a `dark` class on the `<html>` element, which activates all `dark:` prefixed Tailwind utilities throughout the app.

**Q7. What is Cloudinary and why is it used for images?**
> Cloudinary is a cloud-based media management service. Instead of storing images on the server (which doesn't persist on platforms like Render), we upload them to Cloudinary and store only the image URLs in MongoDB. This is more scalable and reliable for production.

**Q8. How does spam detection work?**
> The `checkSpam` function scans the product title and description for known spam keywords like "guaranteed", "100% original", "act now", etc. It also checks if the price is suspiciously low for the given category. If either condition is met, the product is flagged and hidden from the marketplace.

---

## 💼 Interview Questions

**Q: Why MongoDB over SQL for this project?**
> Because the product data is flexible — different categories may have different attributes. MongoDB's schema-less document model made it easier to add fields like `aiCaption`, `predictedPrice`, and `spamReason` without complex migrations. For a college project, speed of development also mattered.

**Q: How would you scale this if it got 10,000 users?**
> I'd add database indexing on frequently queried fields (category, seller, createdAt), implement Redis caching for the product feed, switch to a message queue like BullMQ for AI caption generation (async processing), add CDN for images, and use horizontal scaling on the backend via PM2 or Docker containers.

**Q: What security measures did you implement?**
> Password hashing with bcryptjs (salt rounds = 10), JWT authentication with expiry, CORS configuration for specific frontend origin, input validation before database writes, ownership checks before delete/edit operations.

**Q: What's the difference between `useContext` and Redux?**
> For this project's scale, `useContext` was sufficient. It avoids the boilerplate of Redux (actions, reducers, store) and is built into React. Redux would make more sense for a much larger app with complex shared state that changes frequently, like a real-time collaborative tool.

---

## 🔮 Future Improvements

1. **Real-time chat** between buyer and seller using Socket.IO
2. **Payment integration** with Razorpay for in-app transactions
3. **Product negotiation** — counter-offer system
4. **College verification** — OTP verification via college email domain
5. **Rating/review system** for sellers
6. **Push notifications** for wishlist price drops
7. **Mobile app** using React Native with the same backend
8. **AI price negotiation assistant** — chatbot that helps with bargaining
9. **Product condition scanner** — AI rates product condition from photo
10. **Advanced analytics dashboard** for sellers

---

## 👨‍💻 Author

Built as a 3rd year engineering project. Open for contributions!
