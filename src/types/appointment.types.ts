import type {
  ServiceCategory,
  ServiceGender,
  ServiceItem,
} from "../data/services";
import type { GeoLocationCoords } from "./user.types";

export type { ServiceCategory, ServiceGender, ServiceItem };

export type CancelledByRole = "Customer" | "Admin" | "Barber";

export interface CancelRequest {
  status: "Pending" | "Approved" | "Rejected";
  reason: string;
  requestedAt: string;
  reviewedAt?: string;
}

export interface Appointment {
  id: number | string;
  backendId?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  address?: string;
  location?: GeoLocationCoords;
  service: string;
  serviceId?: string;
  barber: string;
  barberId?: string;
  barberMobile?: string;
  date: string;
  time: string;
  price: number;
  status: "Confirmed" | "Pending" | "Completed" | "Cancelled";
  cancelledBy?: CancelledByRole;
  cancelledByName?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  confirmedBy?: "Admin" | "Barber";
  confirmedByName?: string;
  confirmedAt?: string;
  cancelRequest?: CancelRequest;
  rating?: number;
  review?: string;
  ratedAt?: string;
}

export interface CancelAppointmentPayload {
  id: number | string;
  cancelledBy: CancelledByRole;
  cancelledByName?: string;
  reason?: string;
}

export interface UpdateAppointmentStatusPayload {
  id: number | string;
  status: Appointment["status"];
  updatedBy?: "Admin" | "Barber";
  updatedByName?: string;
}

export interface AppointmentState {
  appointments: Appointment[];
  loadedFromApi: boolean;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

export interface ServiceState {
  services: ServiceItem[];
  loadedFromApi: boolean;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

export interface TimeSlotItem {
  id: number;
  label: string;
  enabled: boolean;
}

export type WeekDay = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export type WeeklyTimeSlots = Record<WeekDay, TimeSlotItem[]>;

export interface PersistedSlotData {
  weeklySlots: WeeklyTimeSlots;
  dateOverrides: Record<string, TimeSlotItem[]>;
}

export interface WeekDateInfo {
  iso: string;
  shortDate: string;
  fullDate: string;
}

// Backend Services API contracts
export interface BackendServiceItem {
  _id: string;
  name: string;
  description?: string;
  price: number;
  duration: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateServicePayload {
  name: string;
  description?: string;
  price: number;
  duration: number;
}

export interface UpdateServicePayload {
  name?: string;
  description?: string;
  price?: number;
  duration?: number;
  isActive?: boolean;
}

export interface GetServicesApiResponse {
  success: boolean;
  count: number;
  data: BackendServiceItem[];
}

export interface ServiceMutationApiResponse {
  success: boolean;
  message: string;
  data: BackendServiceItem;
}

// Backend Appointments API contracts
export interface BackendPopulatedCustomer {
  _id: string;
  name: string;
  email?: string;
  mobile?: string;
  address?: string;
  location?: GeoLocationCoords;
}

export interface BackendPopulatedBarber {
  _id: string;
  name: string;
  email?: string;
  mobile?: string;
  experience?: number;
  specialization?: string;
  isAvailable?: boolean;
}

export interface BackendPopulatedService {
  _id: string;
  name: string;
  description?: string;
  price: number;
  duration?: number;
  isActive?: boolean;
}

export interface BackendAppointmentItem {
  _id: string;
  customer: BackendPopulatedCustomer | string;
  barber: BackendPopulatedBarber | string;
  service: BackendPopulatedService | string;
  date: string;
  time: string;
  price: number;
  status: Appointment["status"];
  address?: string;
  customerMobile?: string;
  location?: GeoLocationCoords;
  cancelledBy?: CancelledByRole;
  cancelledByName?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  confirmedBy?: "Admin" | "Barber";
  confirmedByName?: string;
  confirmedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAppointmentPayload {
  barber: string;
  service: string;
  date: string;
  time: string;
  address: string;
  mobile?: string;
  location?: GeoLocationCoords;
}

export interface GetAppointmentsApiResponse {
  success: boolean;
  count: number;
  data: BackendAppointmentItem[];
}

export interface AppointmentMutationApiResponse {
  success: boolean;
  message: string;
  data: BackendAppointmentItem;
}
