const API_BASE = "http://localhost:8000/api";

function getHeaders(extraHeaders = {}) {
  const headers = { ...extraHeaders };
  const username = localStorage.getItem("username");
  if (username) {
    headers["X-User-Scope"] = username;
  }
  return headers;
}

async function postMultipart(endpoint, data) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(data)) {
    if (value !== null && value !== undefined) {
      formData.append(key, value);
    }
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    headers: getHeaders(),
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.detail || "Request failed");
  }

  return response.json();
}

export const api = {
  async register(username, password) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Registration failed");
    }
    return res.json();
  },

  async login(username, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Login failed");
    }
    return res.json();
  },

  async evaluateProduct({ name, url, image }) {
    return postMultipart("/product", { name, url, image });
  },

  async evaluateFood({ name, url, image }) {
    return postMultipart("/food", { name, url, image });
  },

  async evaluateRemedy({ claim, url, image }) {
    return postMultipart("/remedies", { claim, url, image });
  },

  async evaluateNews({ headline, url, image }) {
    return postMultipart("/news", { headline, url, image });
  },

  async getHistory() {
    const res = await fetch(`${API_BASE}/history`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error("Failed to load search history");
    return res.json();
  },

  async toggleFavorite(itemId) {
    const res = await fetch(`${API_BASE}/history/favorite/${itemId}`, {
      method: "POST",
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error("Failed to toggle favorite bookmark");
    return res.json();
  },

  async deleteHistory(itemId) {
    const res = await fetch(`${API_BASE}/history/${itemId}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error("Failed to delete history item");
    return res.json();
  },

  async conversationalFollowup({ module, query, message, contextStr }) {
    return postMultipart("/followup", { module, query, message, context_str: contextStr });
  },

  async compareItems({ module, item1Id, item2Id }) {
    return postMultipart("/compare", { module, item_id_1: item1Id, item_id_2: item2Id });
  }
};

