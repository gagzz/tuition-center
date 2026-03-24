const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function request(path: string, options: RequestInit = {}) {
  const token = getToken();

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data && typeof data.msg === 'string') msg = data.msg;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return res;
}

// Auth
export async function login(username: string, password: string): Promise<void> {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
  if (data && typeof data.token === 'string') {
    localStorage.setItem('token', data.token);
  } else {
    throw new Error('No token received');
  }
}

export function logout(): void {
  localStorage.removeItem('token');
}

// Students
export async function fetchStudents() {
  return request('/students') as Promise<any[]>;
}

export async function createStudent(payload: {
  fullName: string;
  parentName?: string;
  address?: string;
  phone?: string;
  emergencyContact?: string;
  school?: string;
  enrollmentDate?: string;
  status?: string;
}) {
  return request('/students', {
    method: 'POST',
    body: JSON.stringify(payload)
  }) as Promise<any>;
}

// Subjects
export async function fetchSubjects() {
  return request('/subjects') as Promise<any[]>;
}

export async function createSubject(payload: {
  name: string;
  standardFee: number;
}) {
  return request('/subjects', {
    method: 'POST',
    body: JSON.stringify(payload)
  }) as Promise<any>;
}

// Leads
export async function fetchLeads() {
  return request('/leads') as Promise<any[]>;
}

export async function createLead(payload: {
  parentName: string;
  studentName?: string;
  phone: string;
  school?: string;
  interestedSubject?: string;
  enquiryDate?: string;
  source?: string;
  status?: string;
}) {
  return request('/leads', {
    method: 'POST',
    body: JSON.stringify(payload)
  }) as Promise<any>;
}

// Teachers
export async function fetchTeachers() {
  return request('/teachers') as Promise<any[]>;
}

export async function createTeacher(payload: {
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  joiningDate?: string;
  status?: string;
}) {
  return request('/teachers', {
    method: 'POST',
    body: JSON.stringify(payload)
  }) as Promise<any>;
}

