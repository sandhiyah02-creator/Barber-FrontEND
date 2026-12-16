import api from "./api";
import type {
  Appointment,
  AppointmentMutationApiResponse,
  BackendAppointmentItem,
  CreateAppointmentPayload,
  GetAppointmentsApiResponse,
} from "../types/appointment.types";
import { APPOINTMENTS_STORAGE_KEY } from "../utils/constants";
import { getStoredJson, setStoredJson } from "../utils/helpers";

export function loadAppointments(): Appointment[] {
  const parsed = getStoredJson<unknown>(APPOINTMENTS_STORAGE_KEY, []);
  return Array.isArray(parsed) ? (parsed as Appointment[]) : [];
}

export function saveAppointments(appointments: Appointment[]): void {
  setStoredJson(APPOINTMENTS_STORAGE_KEY, appointments);
}

function normalizeIsoDate(rawDate: string): string {
  if (!rawDate) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(rawDate)) {
    return rawDate.slice(0, 10);
  }
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return rawDate;
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  const d = String(parsed.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatTimestamp(raw?: string): string | undefined {
  if (!raw) return undefined;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? raw : parsed.toLocaleString();
}

export function mapBackendAppointment(
  item: BackendAppointmentItem,
  existing?: Appointment
): Appointment {
  const customerObj =
    typeof item.customer === "object" && item.customer !== null
      ? item.customer
      : null;
  const barberObj =
    typeof item.barber === "object" && item.barber !== null
      ? item.barber
      : null;
  const serviceObj =
    typeof item.service === "object" && item.service !== null
      ? item.service
      : null;

  return {
    id: item._id,
    backendId: item._id,
    customerName: customerObj?.name ?? existing?.customerName,
    customerEmail: customerObj?.email ?? existing?.customerEmail,
    customerPhone:
      item.customerMobile || customerObj?.mobile || existing?.customerPhone,
    address: item.address || customerObj?.address || existing?.address || "",
    location: item.location ?? customerObj?.location ?? existing?.location,
    service: serviceObj?.name ?? existing?.service ?? "Salon Service",
    serviceId:
      serviceObj?._id ??
      (typeof item.service === "string" ? item.service : existing?.serviceId),
    barber: barberObj?.name ?? existing?.barber ?? "Stylist",
    barberId:
      barberObj?._id ??
      (typeof item.barber === "string" ? item.barber : existing?.barberId),
    barberMobile: barberObj?.mobile ?? existing?.barberMobile,
    date: normalizeIsoDate(item.date),
    time: item.time,
    price: item.price,
    status: item.status,
    rating: existing?.rating,
    review: existing?.review,
    ratedAt: existing?.ratedAt,
    cancelledBy: item.cancelledBy ?? existing?.cancelledBy,
    cancelledByName:
      item.cancelledByName || existing?.cancelledByName || undefined,
    cancellationReason:
      item.cancellationReason || existing?.cancellationReason || undefined,
    cancelledAt: formatTimestamp(item.cancelledAt) ?? existing?.cancelledAt,
    confirmedBy: item.confirmedBy ?? existing?.confirmedBy,
    confirmedByName:
      item.confirmedByName || existing?.confirmedByName || undefined,
    confirmedAt: formatTimestamp(item.confirmedAt) ?? existing?.confirmedAt,
  };
}

// POST /api/appointments (Authenticated)
export async function createAppointmentApi(
  payload: CreateAppointmentPayload,
  uiContext?: Partial<Appointment>
): Promise<{ appointment: Appointment; message: string }> {
  const response = await api.post<AppointmentMutationApiResponse>(
    "/appointments",
    payload
  );
  return {
    appointment: mapBackendAppointment(response.data.data, uiContext as Appointment),
    message: response.data.message,
  };
}

// GET /api/appointments/my (Customer)
export async function fetchMyAppointmentsApi(
  existingList: Appointment[] = []
): Promise<Appointment[]> {
  const response = await api.get<GetAppointmentsApiResponse>("/appointments/my");
  return response.data.data.map((item) => {
    const existing = existingList.find(
      (a) => a.backendId === item._id || String(a.id) === item._id
    );
    return mapBackendAppointment(item, existing);
  });
}

// GET /api/appointments/barber (Barber)
export async function fetchBarberAppointmentsApi(
  existingList: Appointment[] = []
): Promise<Appointment[]> {
  const response = await api.get<GetAppointmentsApiResponse>(
    "/appointments/barber"
  );
  return response.data.data.map((item) => {
    const existing = existingList.find(
      (a) => a.backendId === item._id || String(a.id) === item._id
    );
    return mapBackendAppointment(item, existing);
  });
}

// GET /api/appointments/admin (Admin)
export async function fetchAdminAppointmentsApi(
  existingList: Appointment[] = []
): Promise<Appointment[]> {
  const response = await api.get<GetAppointmentsApiResponse>(
    "/appointments/admin"
  );
  return response.data.data.map((item) => {
    const existing = existingList.find(
      (a) => a.backendId === item._id || String(a.id) === item._id
    );
    return mapBackendAppointment(item, existing);
  });
}

// PATCH /api/appointments/:id/status (Admin or Barber)
export async function updateAppointmentStatusApi(
  id: string,
  status: Appointment["status"],
  reason?: string
): Promise<{
  id: string;
  appointment: BackendAppointmentItem;
  message: string;
}> {
  const response = await api.patch<AppointmentMutationApiResponse>(
    `/appointments/${id}/status`,
    {
      status,
      ...(reason ? { reason } : {}),
    }
  );
  return {
    id,
    appointment: response.data.data,
    message: response.data.message,
  };
}

// PATCH /api/appointments/:id/cancel (Authenticated booking owner, Pending only)
export async function cancelMyAppointmentApi(
  id: string,
  reason?: string
): Promise<{
  id: string;
  appointment: BackendAppointmentItem;
  message: string;
}> {
  const response = await api.patch<AppointmentMutationApiResponse>(
    `/appointments/${id}/cancel`,
    reason ? { reason } : undefined
  );
  return {
    id,
    appointment: response.data.data,
    message: response.data.message,
  };
}
