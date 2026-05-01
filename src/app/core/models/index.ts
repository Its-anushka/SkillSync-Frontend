// Core models matching backend DTOs

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
}

export interface User {
  id?: number;
  name: string;
  email: string;
  role: 'USER' | 'MENTOR' | 'ADMIN';
}

export interface Mentor {
  mentorId: number;
  bio: string;
  experience: number;
  hourlyRate: number;
  rating: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  userId: number;
  skills?: Skill[];
  // enriched from user-service
  name?: string;
  email?: string;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
}

export interface Session {
  id: number;
  mentor_id: number;
  learner_id: number;
  session_Date: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';
}

export interface SessionDTO {
  mentor_id: number;
  learner_id: number;
  session_Date: string;
}

export interface Group {
  id: number;
  name: string;
  description: string;
  createdBy: string;
  active: boolean;
  memberCount?: number;
}

export interface GroupResponse {
  id: number;
  name: string;
  description: string;
  createdBy: string;
  active: boolean;
  members: any[];
}

export interface CreateGroupRequest {
  name: string;
  description: string;
}

export interface Review {
  id: number;
  mentorId: number;
  userId: number;
  rating: number;
  reviewComment: string;
  createdAt: string;
}

export interface ReviewRequest {
  mentorId: number;
  userId: number;
  rating: number;
  reviewComment: string;
}

export interface MentorRequest {
  userId: number;
  bio: string;
  experience: number;
  hourlyRate: number;
  skillIds: number[];
  email: string;
}

export interface MentorSearchFilters {
  skillId?: number;
  minRating?: number;
  minExperience?: number;
  maxPrice?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface UserProfile {
  userId: number;
  email: string;
  fullName: string;
  bio: string;
  location: string;
  phone?: string;
  skills: string;
  role: string;
}

export interface ProfileRequest {
  fullName: string;
  bio: string;
  location: string;
  phone?: string;
  skills: string;
}
