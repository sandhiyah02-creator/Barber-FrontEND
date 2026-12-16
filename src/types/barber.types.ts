export interface BarberProfileInfo {
  id: number | string;
  backendId?: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  experience: number;
  specialization: string;
  rating: number;
  avatar: string;
  bio: string;
  isAvailable?: boolean;
}

export interface BarberPersistedState {
  activeBarber: string;
  availabilityMap: Record<string, boolean>;
  breakWindows: Record<string, string>;
}

export interface BarberSliceState extends BarberPersistedState {
  barbers: BarberProfileInfo[];
  loadedFromApi: boolean;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

export interface BarberReviewItem {
  id: string | number;
  barberName: string;
  customerName: string;
  service: string;
  rating: number;
  comment: string;
  date: string;
}

// Backend API contracts (flat Barber schema)
export interface BackendBarberItem {
  _id: string;
  name: string;
  email: string;
  mobile?: string;
  experience: number;
  specialization: string;
  role?: "barber";
  isAvailable: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateBarberPayload {
  name: string;
  email: string;
  password: string;
  mobile?: string;
  experience?: number;
  specialization?: string;
  isAvailable?: boolean;
}

export interface UpdateBarberPayload {
  name?: string;
  email?: string;
  mobile?: string;
  experience?: number;
  specialization?: string;
  isAvailable?: boolean;
}

export interface GetBarbersApiResponse {
  success: boolean;
  count: number;
  data: BackendBarberItem[];
}

export interface CreateBarberApiResponse {
  success: boolean;
  message: string;
  data: BackendBarberItem;
}

export interface UpdateBarberApiResponse {
  success: boolean;
  message: string;
  data: BackendBarberItem;
}

export interface DeleteBarberApiResponse {
  success: boolean;
  message: string;
}
