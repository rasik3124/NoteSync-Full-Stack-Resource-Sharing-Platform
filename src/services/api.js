import axios from "axios";

const API_BASE_URL = "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// 🔐 Automatically attach JWT if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ==============================
// 🔑 AUTH APIs (Hari Domain)
// ==============================

const auth = {
  register: async (data) => {
    const res = await api.post("/auth/register", data);
    return res.data;
  },

  login: async (data) => {
    const res = await api.post("/auth/login", data);
    return res.data;
  },

  getProfile: async () => {
    const res = await api.get("/auth/profile");
    return res.data;
  },

  updateProfile: async (data) => {
    const res = await api.put("/auth/profile", data);
    return res.data;
  },

  githubLogin: () => {
    window.location.href = `${API_BASE_URL}/auth/github/login`;
  }
};

// ==============================
// 📤 UPLOAD APIs (Your Domain)
// ==============================

const upload = {
  uploadResource: async (formData) => {
    const res = await api.post("/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  }
};

// ==============================
// 📚 RESOURCE APIs (Shared)
// ==============================

const resources = {
  getAll: async (params = {}) => {
    const res = await api.get("/resources", { params });
    return res.data;
  },

  getById: async (id) => {
    const res = await api.get(`/resources/${id}`);
    return res.data;
  },

  download: async (id, asFile = false) => {
    const url = `/resources/${id}/download${asFile ? "?direct=1" : ""}`;
    const res = await api.post(url, null, {
      responseType: asFile ? "blob" : "json",
    });
    return res.data;
  },

  rate: async (id, rating, comment) => {
    const res = await api.post(`/resources/${id}/rate`, {
      rating,
      comment,
    });
    return res.data;
  }
};

// ==============================
// 📊 ANALYTICS APIs (Your Domain)
// ==============================

const analytics = {
  getUserAnalytics: async () => {
    const res = await api.get("/analytics/user");
    return res.data;
  }
};

// ==============================
// 🛠 ADMIN APIs (Your Domain)
// ==============================

const admin = {
  getAdminReviews: async () => {
    const res = await api.get("/admin/reviews");
    return res.data;
  },

  approveReview: async (id) => {
    const res = await api.post(`/admin/approve/${id}`);
    return res.data;
  },

  rejectReview: async (id) => {
    const res = await api.post(`/admin/reject/${id}`);
    return res.data;
  }
};

// ==============================
// 🌍 EXPORT MASTER API
// ==============================

export default {
  ...auth,
  ...upload,
  ...resources,
  ...analytics,
  ...admin,
};
