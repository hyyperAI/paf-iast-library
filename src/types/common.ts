// Common types used throughout the application

export interface ApiError {
  name?: string;
  response?: {
    status?: number;
    data?: {
      message?: string;
      error?: string;
    };
  };
  message?: string;
}

export interface FormField<T = string> {
  id: string;
  value: T;
}

export interface SelectOption {
  label: string;
  value: string;
}

export interface LoadingState {
  isLoading: boolean;
  error?: string | null;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
