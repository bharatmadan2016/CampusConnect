import API from './api';

export const authService = {
  login: async (credentials) => {
    const response = await API.post('/auth/login', credentials);
    return response.data;
  },
  registerStudent: async (userData) => {
    const response = await API.post('/auth/register/student', userData);
    return response.data;
  },
  registerStaff: async (userData) => {
    const response = await API.post('/auth/register/staff', userData);
    return response.data;
  },
  logout: async () => {
    try {
      await API.post('/auth/logout');
    } catch {
      // Ignore errors on client logout
    }
  }
};

export const userService = {
  getProfile: async () => {
    const response = await API.get('/users/profile');
    return response.data;
  },
  updateProfile: async (data) => {
    const response = await API.put('/users/profile', data);
    return response.data;
  },
  searchUsers: async (params) => {
    const response = await API.get('/users/search', { params });
    return response.data;
  },
  getUserById: async (id) => {
    const response = await API.get(`/users/${id}`);
    return response.data;
  }
};

export const issueService = {
  createIssue: async (data) => {
    const response = await API.post('/issues', data);
    return response.data;
  },
  getMyIssues: async (params) => {
    const response = await API.get('/issues/my', { params });
    return response.data;
  },
  getAllIssues: async (params) => {
    const response = await API.get('/issues', { params });
    return response.data;
  },
  getIssueById: async (id) => {
    const response = await API.get(`/issues/${id}`);
    return response.data;
  },
  updateIssueStatus: async (id, data) => {
    const response = await API.patch(`/issues/${id}/status`, data);
    return response.data;
  }
};

export const departmentService = {
  getAll: async () => {
    const response = await API.get('/departments');
    return response.data;
  },
  getById: async (id) => {
    const response = await API.get(`/departments/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await API.post('/departments', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await API.put(`/departments/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await API.delete(`/departments/${id}`);
    return response.data;
  },
  assignStaff: async (id, staffIds) => {
    const response = await API.post(`/departments/${id}/assign-staff`, { staffIds });
    return response.data;
  },
  getStats: async (id) => {
    const response = await API.get(`/departments/${id}/stats`);
    return response.data;
  }
};

export const announcementService = {
  getAll: async (params) => {
    const response = await API.get('/announcements', { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await API.get(`/announcements/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await API.post('/announcements', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await API.put(`/announcements/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await API.delete(`/announcements/${id}`);
    return response.data;
  },
  pin: async (id) => {
    const response = await API.patch(`/announcements/${id}/pin`);
    return response.data;
  }
};

export const notificationService = {
  getAll: async (params) => {
    const response = await API.get('/notifications', { params });
    return response.data;
  },
  markRead: async (id) => {
    const response = await API.patch(`/notifications/${id}/read`);
    return response.data;
  },
  getUnreadCount: async () => {
    const response = await API.get('/notifications/unread/count');
    return response.data;
  }
};
