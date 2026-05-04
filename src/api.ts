const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const getAccessToken = () => localStorage.getItem('medchain_access');
export const setTokens = (access: string, refresh: string) => {
  localStorage.setItem('medchain_access', access);
  localStorage.setItem('medchain_refresh', refresh);
};
export const clearTokens = () => {
  localStorage.removeItem('medchain_access');
  localStorage.removeItem('medchain_refresh');
  localStorage.removeItem('medchain_user');
};

async function request<T>(endpoint: string, options: RequestInit = {}, auth = true): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getAccessToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: 'Request failed' }));
    const message = errorData.detail ||
      errorData.non_field_errors?.[0] ||
      Object.values(errorData).flat().join(' ') ||
      'API Error';
    throw new Error(message);
  }

  return response.json();
}

export const authApi = {
  login: (username: string, password: string) =>
    request<{ access: string; refresh: string; user: any }>('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }, false),

  register: (data: any) =>
    request('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(data),
    }, false),

  getProfile: () => request<any>('/auth/me/'),

  updateProfile: (data: FormData) =>
    request<any>('/auth/me/', {
      method: 'PATCH',
      body: data,
    }),

  getDoctors: () => request<any[]>('/auth/admin/doctors/'),

  approveDoctor: (id: number) => 
    request<any>(`/auth/admin/doctors/${id}/approve/`, {
      method: 'POST',
    }),

  devActivateAll: () =>
    request<any>('/auth/dev/activate-all/', {
      method: 'POST',
    }, false),
};

export const blockchainApi = {
  addRecord: (data: { name: string; symptoms: string; vitals: string; doctor: string }) =>
    fetch('http://localhost:5000/addRecord', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(res => res.json()),

  getChain: () =>
    fetch('http://localhost:5000/chain').then(res => res.json()),

  validate: () =>
    fetch('http://localhost:5000/validate').then(res => res.json()),
};

export const samuDispatchApi = {
  dispatch: (data: any) =>
    fetch('http://localhost:5001/dispatch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(res => res.json()),

  getCases: () =>
    fetch('http://localhost:5001/cases').then(res => res.json()),
};



export const patientApi = {
  list: () => request<any[]>('/patients/'),
  create: (data: any) => request<any>('/patients/', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  get: (id: string) => request<any>(`/patients/${id}/`),
  uploadFile: (id: string, data: FormData) => request<any>(`/patients/${id}/upload_file/`, {
    method: 'POST',
    body: data,
  }),
  addConsultation: (id: string, data: any) => request<any>(`/patients/${id}/add_consultation/`, {
    method: 'POST',
    body: data instanceof FormData ? data : JSON.stringify(data),
  }),
};

export const samuApi = {
  list: () => request<any[]>('/samu/cases/'),
  pending: () => request<any[]>('/samu/cases/pending/'),
  create: (data: any) => request<any>('/samu/cases/', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  accept: (id: number) => request<any>(`/samu/cases/${id}/accept/`, {
    method: 'POST',
  }),
};
