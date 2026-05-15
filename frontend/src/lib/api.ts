const normalizeApiUrl = (apiUrl: string) => {
  const trimmed = apiUrl.endsWith('/') && apiUrl !== '/' ? apiUrl.slice(0, -1) : apiUrl;
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

const API_URL = normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL || '/api');

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  getToken(): string | null {
    if (this.token) return this.token;
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token');
    }
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP ${res.status}`);
    }

    return res.json();
  }

  // Auth
  async register(data: { name: string; email: string; password: string }) {
    return this.request<{ user: any; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: { email: string; password: string }) {
    return this.request<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMe() {
    return this.request<any>('/auth/me');
  }

  // Listings
  async getListings(params?: Record<string, string>) {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any>(`/listings${query}`);
  }

  async getListing(id: string) {
    return this.request<any>(`/listings/${id}`);
  }

  async createListing(data: any) {
    return this.request<any>('/listings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateListing(id: string, data: any) {
    return this.request<any>(`/listings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteListing(id: string) {
    return this.request<any>(`/listings/${id}`, { method: 'DELETE' });
  }

  async getHostListings() {
    return this.request<any>('/listings/host/mine');
  }

  async setAvailability(listingId: string, dates: string[], status: string) {
    return this.request<any>(`/listings/${listingId}/availability`, {
      method: 'POST',
      body: JSON.stringify({ dates, status }),
    });
  }

  // Bookings
  async createBooking(data: { listingId: string; checkIn: string; checkOut: string; guests: number }) {
    return this.request<any>('/bookings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getUserBookings(status?: string) {
    const query = status ? `?status=${status}` : '';
    return this.request<any>(`/bookings/user${query}`);
  }

  async getHostBookings() {
    return this.request<any>('/bookings/host');
  }

  async updateBookingStatus(id: string, status: string) {
    return this.request<any>(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  // Reviews
  async createReview(data: { bookingId: string; rating: number; comment: string }) {
    return this.request<any>('/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getListingReviews(listingId: string) {
    return this.request<any>(`/reviews/listing/${listingId}`);
  }

  // Payments
  async createPaymentIntent(bookingId: string) {
    return this.request<{ clientSecret: string }>('/payments/create-intent', {
      method: 'POST',
      body: JSON.stringify({ bookingId }),
    });
  }

  async confirmPayment(bookingId: string, paymentIntentId: string) {
    return this.request<any>('/payments/confirm', {
      method: 'POST',
      body: JSON.stringify({ bookingId, paymentIntentId }),
    });
  }

  // Upload
  async uploadImage(base64Image: string) {
    return this.request<{ url: string; publicId: string }>('/upload', {
      method: 'POST',
      body: JSON.stringify({ image: base64Image }),
    });
  }
}

export const api = new ApiClient();
export default api;
