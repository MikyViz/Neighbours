import axios, { AxiosInstance } from 'axios';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      config => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      error => Promise.reject(error),
    );

    // Response interceptor
    this.client.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401) {
          localStorage.removeItem('accessToken');
          // Redirect only if not already on auth pages
          if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/auth')) {
            window.location.href = '/auth/login';
          }
        }
        return Promise.reject(error);
      },
    );
  }

  // Auth
  async register(idToken: string, displayName?: string, role?: string) {
    const { data } = await this.client.post('/auth/register', { idToken, displayName, role });
    return data;
  }

  async login(idToken: string) {
    const { data } = await this.client.post('/auth/login', { idToken });
    return data;
  }

  // Users
  async getProfile() {
    const { data } = await this.client.get('/users/me');
    return data;
  }

  async updateProfile(updates: any) {
    const { data } = await this.client.put('/users/me', updates);
    return data;
  }

  async addFcmToken(token: string) {
    const { data } = await this.client.post('/users/fcm-token', { token });
    return data;
  }

  // Events
  async getEventsNearby(params: {
    latitude: number;
    longitude: number;
    radius?: number;
    type?: string;
  }) {
    const { data } = await this.client.get('/events/nearby', { params });
    return data;
  }

  async getEventById(id: string) {
    const { data } = await this.client.get(`/events/${id}`);
    return data;
  }

  async createEvent(eventData: any) {
    const { data } = await this.client.post('/events', eventData);
    return data;
  }

  async updateEvent(id: string, updates: any) {
    const { data } = await this.client.put(`/events/${id}`, updates);
    return data;
  }

  async deleteEvent(id: string) {
    const { data } = await this.client.delete(`/events/${id}`);
    return data;
  }

  async getMyEvents() {
    const { data } = await this.client.get('/events/my');
    return data;
  }

  // Comments
  async getComments(eventId: string) {
    const { data } = await this.client.get('/comments', { params: { eventId } });
    return data;
  }

  async createComment(commentData: any) {
    const { data } = await this.client.post('/comments', commentData);
    return data;
  }

  async deleteComment(id: string) {
    const { data } = await this.client.delete(`/comments/${id}`);
    return data;
  }

  // Notifications
  async getNotifications(limit?: number) {
    const { data } = await this.client.get('/notifications', { params: { limit } });
    return data;
  }

  async markNotificationAsRead(id: string) {
    const { data } = await this.client.put(`/notifications/${id}/read`);
    return data;
  }

  async markAllNotificationsAsRead() {
    const { data } = await this.client.put('/notifications/read-all');
    return data;
  }

  async deleteNotification(id: string) {
    const { data } = await this.client.delete(`/notifications/${id}`);
    return data;
  }
}

export const api = new ApiClient();
