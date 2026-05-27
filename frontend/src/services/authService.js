import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '/api';

const authService = {
  register: async (data) => {
    const res = await axios.post(`${BASE}/auth/register`, data);
    return res.data;
  },

  login: async (data) => {
    const res = await axios.post(`${BASE}/auth/login`, data);
    return res.data;
  },

  getProfile: async () => {
    const res = await axios.get(`${BASE}/auth/profile`);
    return res.data;
  }
};

export default authService;
