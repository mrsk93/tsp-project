import { Session, SessionListItem, UploadResponse, SearchResult } from '@/types/session';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new ApiError(response.status, error.message || 'Request failed');
  }

  return response.json();
}

export function uploadFile(
  file: File,
  onProgress?: (progress: number) => void,
): Promise<UploadResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('file', file);

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        const progress = Math.round((e.loaded / e.total) * 100);
        onProgress(progress);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.response));
        } catch {
          reject(new ApiError(xhr.status, 'Invalid response'));
        }
      } else {
        try {
          const error = JSON.parse(xhr.response);
          reject(new ApiError(xhr.status, error.message || 'Upload failed'));
        } catch {
          reject(new ApiError(xhr.status, 'Upload failed'));
        }
      }
    });

    xhr.addEventListener('error', () => {
      reject(new ApiError(0, 'Network error'));
    });

    xhr.addEventListener('abort', () => {
      reject(new ApiError(0, 'Upload cancelled'));
    });

    xhr.open('POST', `${API_BASE}/sessions/upload`);
    xhr.send(formData);
  });
}

export const sessionApi = {
  upload: uploadFile,

  getAll: (): Promise<SessionListItem[]> => request<SessionListItem[]>('/sessions'),

  getById: (id: string): Promise<Session> => request<Session>(`/sessions/${id}`),

  search: (query: string, limit?: number): Promise<SearchResult[]> =>
    request<SearchResult[]>('/sessions/search', {
      method: 'POST',
      body: JSON.stringify({ query, limit }),
    }),
};
