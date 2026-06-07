export interface User {
  id: number;
  username: string;
  profile_url: string;
  created_at: string;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  category: string;
  user_id: number;
  created_at: string;
  parent_thread: string | null;
  likes: number;
  tags?: string[];
  username?: string; // Often added when fetching posts
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: {
    id: number;
    name: string;
    pfp_path: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}
