import axios from "axios";
import api from "./api";
import type {
  AuthApiResponse,
  AuthSession,
  BackendRole,
  GetCustomersApiResponse,
  GeoLocationCoords,
  NotificationRole,
  PortalRole,
  RegisterApiResponse,
  RegisterUserPayload,
  StoredUser,
  UpdateMyProfilePayload,
  UserProfileApiData,
  UserProfileApiResponse,
} from "../types/user.types";
import {
  AUTH_STORAGE_KEY,
  AUTH_TOKEN_STORAGE_KEY,
  READ_NOTIFICATIONS_KEY,
  USERS_STORAGE_KEY,
} from "../utils/constants";
import {
  getStoredJson,
  removeStoredKey,
  setStoredJson,
} from "../utils/helpers";

export const mapBackendRole = (role: BackendRole): PortalRole => {
  const roleMap: Record<BackendRole, PortalRole> = {
    customer: "Customer",
    barber: "Barber",
    admin: "Admin",
  };
  return roleMap[role];
};

export const mapFrontendRole = (role: PortalRole): BackendRole => {
  const roleMap: Record<PortalRole, BackendRole> = {
    Customer: "customer",
    Barber: "barber",
    Admin: "admin",
  };
  return roleMap[role];
};

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (axios.isAxiosError(error)) {
    const serverMsg = (error.response?.data as { message?: string } | undefined)
      ?.message;
    if (serverMsg) return serverMsg;
    if (!error.response) {
      return "Unable to reach server. Please ensure the backend is running.";
    }
  }
  return fallback;
}

// GET /api/health
export async function checkHealthApi(): Promise<{ message: string }> {
  const response = await api.get<{ message: string }>("/health");
  return response.data;
}

// POST /api/auth/register
export async function registerUser(data: RegisterUserPayload) {
  const response = await api.post<RegisterApiResponse>("/auth/register", {
    name: data.name,
    email: data.email,
    password: data.password,
    role: data.role ?? "customer",
    ...(data.mobile ? { mobile: data.mobile } : {}),
    ...(data.address ? { address: data.address } : {}),
    ...(data.location ? { location: data.location } : {}),
    ...(data.experience !== undefined ? { experience: data.experience } : {}),
    ...(data.specialization ? { specialization: data.specialization } : {}),
  });

  return {
    ...response.data,
    frontendRole: mapBackendRole(response.data.data.role),
  };
}

// POST /api/auth/login
export async function loginUser(data: {
  email: string;
  password: string;
}) {
  const response = await api.post<AuthApiResponse>("/auth/login", {
    email: data.email,
    password: data.password,
  });

  const user = response.data.data;

  return {
    ...response.data,
    frontendRole: mapBackendRole(user.role),
  };
}

// GET /api/users/me
export async function getMyProfile() {
  const response = await api.get<UserProfileApiResponse>("/users/me");
  const user = response.data.data;

  return {
    ...response.data,
    frontendRole: mapBackendRole(user.role),
  };
}

// PUT /api/users/me
export async function updateMyProfileApi(data: UpdateMyProfilePayload) {
  const response = await api.put<UserProfileApiResponse>("/users/me", data);
  return {
    ...response.data,
    frontendRole: mapBackendRole(response.data.data.role),
  };
}

// GET /api/users/customers (Admin only)
export async function fetchAllCustomersApi(): Promise<UserProfileApiData[]> {
  const response = await api.get<GetCustomersApiResponse>("/users/customers");
  return response.data.data;
}

// Hydrate & verify session using stored JWT token
export async function syncCurrentUserProfile(): Promise<{
  session: AuthSession | null;
  unauthorized: boolean;
}> {
  const token = getAuthToken();
  if (!token) {
    return {
      session: loadAuthSession() as AuthSession | null,
      unauthorized: false,
    };
  }

  try {
    const profileRes = await getMyProfile();
    const user = profileRes.data;
    const existing = loadAuthSession();
    const mobile = user.mobile ?? existing?.mobile ?? existing?.phone;
    const address = user.address ?? existing?.address;
    const location = user.location ?? existing?.location;
    const nextSession: AuthSession = {
      id: user._id ?? user.id ?? existing?.id,
      role: profileRes.frontendRole,
      name: user.name,
      email: user.email,
      mobile,
      phone: mobile,
      address,
      location,
      experience: user.experience ?? existing?.experience,
      specialization: user.specialization ?? existing?.specialization,
      isAvailable: user.isAvailable ?? existing?.isAvailable,
      rememberMe: existing?.rememberMe ?? true,
      signedInAt: existing?.signedInAt ?? new Date().toISOString(),
    };
    saveAuthSession(nextSession);
    return { session: nextSession, unauthorized: false };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearAuthSession();
      return { session: null, unauthorized: true };
    }
    return {
      session: loadAuthSession() as AuthSession | null,
      unauthorized: false,
    };
  }
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveAuthToken(token: string): void {
  try {
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage errors
  }
}

export function loadUsers(): StoredUser[] {
  const parsed = getStoredJson<unknown>(USERS_STORAGE_KEY, []);
  return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
}

export function saveUsers(users: StoredUser[]): void {
  setStoredJson(USERS_STORAGE_KEY, users);
}

export function loadAuthSession(): Partial<AuthSession> | null {
  return getStoredJson<Partial<AuthSession> | null>(AUTH_STORAGE_KEY, null);
}

export function saveAuthSession(session: AuthSession): void {
  setStoredJson(AUTH_STORAGE_KEY, session);
}

export function clearAuthSession(): void {
  removeStoredKey(AUTH_STORAGE_KEY);
  removeStoredKey(AUTH_TOKEN_STORAGE_KEY);
}

export function getSignedInCustomerContact(): {
  name: string;
  phone: string;
  address: string;
  location?: GeoLocationCoords;
} {
  const parsed = loadAuthSession();

  if (parsed?.role === "Customer") {
    return {
      name: parsed.name || "Sathish",
      phone: parsed.phone || parsed.mobile || "9876543210",
      address: parsed.address || "",
      location: parsed.location,
    };
  }

  return { name: "Sathish", phone: "9876543210", address: "" };
}

export function getSignedInCustomerName(): string {
  return getSignedInCustomerContact().name;
}

export function loadReadNotificationIds(): Record<
  NotificationRole,
  string[]
> {
  const parsed = getStoredJson<Partial<Record<NotificationRole, string[]>>>(
    READ_NOTIFICATIONS_KEY,
    {}
  );

  return {
    Customer: Array.isArray(parsed.Customer) ? parsed.Customer : [],
    Admin: Array.isArray(parsed.Admin) ? parsed.Admin : [],
    Barber: Array.isArray(parsed.Barber) ? parsed.Barber : [],
  };
}

export function saveReadNotificationIds(
  next: Record<NotificationRole, string[]>
): void {
  setStoredJson(READ_NOTIFICATIONS_KEY, next);
}
