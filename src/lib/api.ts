import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Custom error for authentication failures
export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Log request
    console.log(`[API REQUEST] ${config.method?.toUpperCase()} ${config.url}`, {
      headers: config.headers,
      data: config.data,
    });
    return config;
  },
  (error) => {
    console.error('[API REQUEST ERROR]', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => {
    // Log successful response
    console.log(`[API RESPONSE] ${response.config.method?.toUpperCase()} ${response.config.url}`, {
      status: response.status,
      data: response.data,
    });
    return response;
  },
  (error) => {
    // Log error response
    console.error(`[API ERROR] ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message,
    });
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      throw new AuthError('Authentication required. Please login again.');
    }
    return Promise.reject(error);
  }
);

export default apiClient;

export const auth = {
  login: async (registrationNo: string, password: string) => {
    console.log('[AUTH] Student login attempt:', { registrationNo });
    const response = await apiClient.post('/auth/login', { registrationNo, password });
    console.log('[AUTH] Student login successful:', response.data);
    return response.data;
  },

  loginAdmin: async (registrationNo: string, password: string) => {
    console.log('[AUTH] Admin login attempt:', { registrationNo });
    const response = await apiClient.post('/auth/admin/login', { registrationNo, password });
    console.log('[AUTH] Admin login successful:', response.data);
    return response.data;
  },

  register: async (data: {
    registrationNo: string;
    phoneNumber: string;
    email: string;
    semester: string;
    password: string;
  }) => {
    console.log('[AUTH] Register attempt:', { ...data, password: '***' });
    const response = await apiClient.post('/auth/register', data);
    console.log('[AUTH] Register successful:', response.data);
    return response.data;
  },
};

export const rooms = {
  getAll: async (date?: string) => {
    const params = date ? { date } : {};
    const response = await apiClient.get('/rooms', { params });
    console.log('[ROOMS] Fetched all rooms:', response.data);
    return response.data.data.rooms;
  },

  getById: async (id: string) => {
    const response = await apiClient.get(`/rooms/${id}`);
    console.log(`[ROOM] Fetched room ${id}:`, response.data);
    return response.data;
  },

  getByIdWithBookings: async (id: string) => {
    const response = await apiClient.get(`/rooms/${id}`);
    console.log(`[ROOM] Fetched room ${id} with bookings:`, response.data);
    return response.data;
  },

  getAvailability: async (id: string, date?: string) => {
    const params = date ? { date } : {};
    const response = await apiClient.get(`/rooms/${id}/availability`, { params });
    console.log(`[ROOM] Fetched availability for room ${id}:`, response.data);
    return response.data;
  },
};

export const bookings = {
  getAll: async (params?: { date?: string; status?: string }) => {
    const response = await apiClient.get('/bookings', { params });
    console.log('[BOOKINGS] Fetched all bookings:', response.data);
    return response.data;
  },

  getMy: async () => {
    const response = await apiClient.get('/bookings/my');
    console.log('[BOOKINGS] Fetched my bookings:', response.data);
    return response.data;
  },

  getByDate: async (date: string) => {
    const response = await apiClient.get(`/bookings/date/${date}`);
    console.log(`[BOOKINGS] Fetched bookings for ${date}:`, response.data);
    return response.data;
  },

  create: async (data: {
    roomId: string;
    studentId?: string;
    registrationNo: string;
    applicantName: string;
    applicantPhone: string;
    applicantEmail: string;
    applicantSemester: string;
    groupMemberCount: number;
    members?: { name: string; registrationNo: string }[];
  }) => {
    console.log('[BOOKING] Creating new booking with data:', data);
    const response = await apiClient.post('/bookings', data);
    console.log('[BOOKING] Created booking:', response.data);
    return response.data;
  },

  update: async (id: string, data: { requestStatus: string }) => {
    console.log(`[BOOKING] Updating booking ${id}:`, data);
    const response = await apiClient.put(`/bookings/${id}`, data);
    console.log('[BOOKING] Updated booking:', response.data);
    return response.data;
  },

  delete: async (id: string) => {
    console.log(`[BOOKING] Deleting booking ${id}`);
    const response = await apiClient.delete(`/bookings/${id}`);
    console.log('[BOOKING] Deleted booking:', response.data);
    return response.data;
  },
};

export const queue = {
  getStatus: async (roomId: string, date: string, timeSlot: string) => {
    const response = await apiClient.get(`/queue/${roomId}/${date}/${timeSlot}`);
    // Transform snake_case to camelCase to match frontend expectations
    const data = response.data;
    if (data && data.data) {
      data.data.queueCount = data.data.queue_count;
      data.data.maxQueue = data.data.max_queue;
    }
    console.log(`[QUEUE] Fetched queue for room ${roomId}, ${date}, ${timeSlot}:`, data);
    return data;
  },
};

export const admin = {
  approveBooking: async (id: string) => {
    console.log(`[ADMIN] Approving booking ${id}`);
    const response = await apiClient.put(`/admin/bookings/${id}/approve`);
    console.log('[ADMIN] Approved booking:', response.data);
    return response.data;
  },

  rejectBooking: async (id: string) => {
    console.log(`[ADMIN] Rejecting booking ${id}`);
    const response = await apiClient.put(`/admin/bookings/${id}/reject`);
    console.log('[ADMIN] Rejected booking:', response.data);
    return response.data;
  },
};

export const students = {
  getAll: async (search?: string) => {
    const params = search ? { search } : {};
    const response = await apiClient.get('/students', { params });
    console.log('[STUDENTS] Fetched all students:', response.data);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get(`/students/${id}`);
    console.log(`[STUDENT] Fetched student ${id}:`, response.data);
    return response.data;
  },

  getMembers: async (id: string) => {
    const response = await apiClient.get(`/students/${id}/members`);
    console.log(`[STUDENT] Fetched members for student ${id}:`, response.data);
    return response.data;
  },
};
