import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '/api';

const productService = {
  getProducts: async (params = {}) => {
    const res = await axios.get(`${BASE}/products`, { params });
    return res.data;
  },

  getProductById: async (id) => {
    const res = await axios.get(`${BASE}/products/${id}`);
    return res.data;
  },

  createProduct: async (formData) => {
    const res = await axios.post(`${BASE}/products`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  updateProduct: async (id, formData) => {
    const res = await axios.put(`${BASE}/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  deleteProduct: async (id) => {
    const res = await axios.delete(`${BASE}/products/${id}`);
    return res.data;
  },

  toggleWishlist: async (id) => {
    const res = await axios.post(`${BASE}/products/wishlist/${id}`);
    return res.data;
  },

  getMyProducts: async () => {
    const res = await axios.get(`${BASE}/products/my`);
    return res.data;
  }
};

export default productService;
