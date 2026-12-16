export type PortalRole = "Customer" | "Barber" | "Admin";
export type AuthMode = "signin" | "signup" | "forgot";

export interface GeoLocationCoords {
  lat: number;
  lng: number;
}

export interface StoredUser {
  role: PortalRole;
  name: string;
  email: string;
  phone?: string;
  password: string;
}

export interface AuthSession {
  id?: string;
  role: PortalRole;
  name: string;
  email: string;
  phone?: string;
  mobile?: string;
  address?: string;
  location?: GeoLocationCoords;
  experience?: number;
  specialization?: string;
  isAvailable?: boolean;
  rememberMe: boolean;
  signedInAt: string;
}

export type NotificationRole = PortalRole;

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  meta: string;
  tone: "success" | "warning" | "error" | "info";
  link: string;
}

// Backend API response types
export type BackendRole = "customer" | "barber" | "admin";

export interface AuthApiUser {
  id: string;
  name: string;
  email: string;
  role: BackendRole;
  mobile?: string;
  address?: string;
  location?: GeoLocationCoords;
  experience?: number;
  specialization?: string;
  isAvailable?: boolean;
}

export interface RegisterUserPayload {
  name: string;
  email: string;
  password: string;
  role?: BackendRole;
  mobile?: string;
  address?: string;
  location?: GeoLocationCoords;
  experience?: number;
  specialization?: string;
}

export interface RegisterApiResponse {
  success: boolean;
  message: string;
  data: AuthApiUser;
}

export interface AuthApiResponse {
  success: boolean;
  message: string;
  token: string;
  data: AuthApiUser;
}

export interface UserProfileApiData {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: BackendRole;
  mobile?: string;
  address?: string;
  location?: GeoLocationCoords;
  experience?: number;
  specialization?: string;
  isAvailable?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserProfileApiResponse {
  success: boolean;
  data: UserProfileApiData;
}

export interface UpdateMyProfilePayload {
  mobile?: string;
  address?: string;
  location?: GeoLocationCoords;
}

export interface GetCustomersApiResponse {
  success: boolean;
  count: number;
  data: UserProfileApiData[];
}
