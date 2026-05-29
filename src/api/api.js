const API_BASE_URL =
  window.location.hostname === "127.0.0.1" ||
  window.location.hostname === "localhost" ||
  window.location.hostname === ""
    ? "http://127.0.0.1:8000"
    : window.location.origin + "/api";

    
export const CustomerAPI = {
  async getProfile(customerId) {
    const response = await fetch(`${API_BASE_URL}/customers/${customerId}`);
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
  async updateProfile(customerId, data) {
    const response = await fetch(`${API_BASE_URL}/customers/${customerId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
};

export const WorkerAPI = {
  async getProfile(workerId) {
    const response = await fetch(`${API_BASE_URL}/workers/${workerId}`);
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
  async updateProfile(workerId, data) {
    const response = await fetch(`${API_BASE_URL}/workers/${workerId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
  async getIncomingJobs(workerId) {
    const response = await fetch(`${API_BASE_URL}/workers/worker/${workerId}`);
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
};

export const BookingsAPI = {
  async create(customerId, data) {
    const response = await fetch(
      `${API_BASE_URL}/bookings/?customer_id=${customerId}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      },
    );
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
  async getForCustomer(customerId) {
    const response = await fetch(
      `${API_BASE_URL}/bookings/customer/${customerId}`,
    );
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
  async getForWorker(workerId) {
    const response = await fetch(`${API_BASE_URL}/bookings/worker/${workerId}`);
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
  async updateStatus(bookingId, status, workerId = null) {
    const response = await fetch(
      `${API_BASE_URL}/bookings/${bookingId}/status`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: status, worker_id: workerId }),
      },
    );
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
};

export const AuthAPI = {
  async login(type, data) {
    const endpoint = type === "customer" ? "customers/login" : "workers/login";
    const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
  async signup(type, data) {
    const endpoint =
      type === "customer" ? "customers/signup" : "workers/signup";
    const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
};

export const AdminAPI = {
  async login(username, password) {
    const response = await fetch(`${API_BASE_URL}/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
  async getAllWorkers() {
    const response = await fetch(`${API_BASE_URL}/admin/workers/all`);
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
  async updateWorkerStatus(workerId, status) {
    const response = await fetch(
      `${API_BASE_URL}/admin/workers/${workerId}/status`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      },
    );
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
  async deleteWorker(workerId) {
    const response = await fetch(`${API_BASE_URL}/admin/workers/${workerId}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
};

export const ContactAPI = {
  async sendMessage(data) {
    const response = await fetch(`${API_BASE_URL}/contact/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  },
};
