type RequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface ApiClientConfig {
  method: RequestMethod;
  endpoint: string;
  body?: any;
  params?: Record<string, string>;
  useBackendDirect?: boolean;
}

class ApiClient {
  private getBaseUrl(useBackendDirect: boolean = false): string {
    if (useBackendDirect) {
      return process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';
    }
    return '';
  }

  private buildUrl(endpoint: string, params?: Record<string, string>, useBackendDirect: boolean = false): string {
    const baseUrl = this.getBaseUrl(useBackendDirect);
    let url = `${baseUrl}${endpoint}`;

    if (params) {
      const queryString = new URLSearchParams(params).toString();
      url += `?${queryString}`;
    }

    return url;
  }

  async request<T>(config: ApiClientConfig): Promise<T> {
    const { method, endpoint, body, params, useBackendDirect = false } = config;

    const url = this.buildUrl(endpoint, params, useBackendDirect);

    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (body && method !== 'GET') {
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, options);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API Error [${method} ${endpoint}]:`, error);
      throw error;
    }
  }

  get<T>(endpoint: string, params?: Record<string, string>, useBackendDirect: boolean = false): Promise<T> {
    return this.request<T>({ method: 'GET', endpoint, params, useBackendDirect });
  }

  post<T>(endpoint: string, body?: any, useBackendDirect: boolean = false): Promise<T> {
    return this.request<T>({ method: 'POST', endpoint, body, useBackendDirect });
  }

  put<T>(endpoint: string, body?: any, useBackendDirect: boolean = false): Promise<T> {
    return this.request<T>({ method: 'PUT', endpoint, body, useBackendDirect });
  }

  patch<T>(endpoint: string, body?: any, useBackendDirect: boolean = false): Promise<T> {
    return this.request<T>({ method: 'PATCH', endpoint, body, useBackendDirect });
  }

  delete<T>(endpoint: string, params?: Record<string, string>, useBackendDirect: boolean = false): Promise<T> {
    return this.request<T>({ method: 'DELETE', endpoint, params, useBackendDirect });
  }
}

export const apiClient = new ApiClient();

export const groupsApi = {
  create: (data: any) => apiClient.post('/api/groups/create', data),
  join: (data: any) => apiClient.post('/api/groups/join', data),
  getActive: (clerkId: string) => apiClient.get('/api/groups/active', { clerkId }),
  getArchive: (clerkId: string) => apiClient.get('/api/groups/archive', { clerkId }),
  delete: (id: string, clerkId: string) => apiClient.delete(`/api/groups/${id}`, { clerkId }),
  updateDistanceThreshold: (data: any) => apiClient.patch('/api/groups/distanceThreshold', data),
};

export const notificationsApi = {
  get: (clerkId: string) => apiClient.get('/api/notifications', { clerkId }),
  markAll: (clerkId: string) => apiClient.patch('/api/notifications/mark-all', { clerkId }),
};

export const safetyApi = {
  startMonitoring: (data: any) => apiClient.post('/api/safety/monitor/start', data),
  stopMonitoring: (data: any) => apiClient.post('/api/safety/monitor/stop', data),
  getAlerts: (groupId: string, userId: string) => apiClient.get(`/api/safety/alerts/${groupId}`, { userId }),
};

export const aiApi = {
  generateInsights: (data: any) => apiClient.post('/api/ai/insights/generate', data),
  getInsights: (groupId: string, userId: string) => apiClient.get(`/api/ai/insights/${groupId}`, { userId }),
  optimizeRoute: (data: any) => apiClient.post('/api/ai/optimize/route', data),
  analyzeMessage: (data: any) => apiClient.post('/api/ai/analyze/message', data),
};
