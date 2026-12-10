export interface RequestConfig {
  params?: Record<string, unknown>;

  headers?: Record<string, string>;

  signal?: AbortSignal;

  responseType?: 'blob';

  onUploadProgress?: (event: UploadProgressEvent) => void;
}

export interface UploadProgressEvent {
  loaded: number;

  total?: number;
}

export interface HttpService {
  get<T>(url: string, config?: RequestConfig): Promise<T>;

  post<T>(url: string, body?: unknown, config?: RequestConfig): Promise<T>;

  put<T>(url: string, body?: unknown, config?: RequestConfig): Promise<T>;

  patch<T>(url: string, body?: unknown, config?: RequestConfig): Promise<T>;

  delete<T>(url: string, config?: RequestConfig): Promise<T>;
}
