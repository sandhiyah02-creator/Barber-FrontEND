import api from "./api";
import type {
  BackendBarberItem,
  BarberPersistedState,
  BarberProfileInfo,
  CreateBarberApiResponse,
  CreateBarberPayload,
  DeleteBarberApiResponse,
  GetBarbersApiResponse,
  UpdateBarberApiResponse,
  UpdateBarberPayload,
} from "../types/barber.types";
import {
  BARBER_ROSTER,
  BARBERS_STORAGE_KEY,
  DEFAULT_BARBER_STATE,
} from "../utils/constants";
import { getStoredJson, setStoredJson } from "../utils/helpers";

export function loadBarberState(): BarberPersistedState {
  const parsed = getStoredJson<Partial<BarberPersistedState>>(
    BARBERS_STORAGE_KEY,
    DEFAULT_BARBER_STATE
  );
  const validBarber = BARBER_ROSTER.some((b) => b.name === parsed.activeBarber)
    ? (parsed.activeBarber as string)
    : DEFAULT_BARBER_STATE.activeBarber;

  return {
    activeBarber: validBarber,
    availabilityMap: {
      ...DEFAULT_BARBER_STATE.availabilityMap,
      ...(parsed.availabilityMap ?? {}),
    },
    breakWindows: {
      ...DEFAULT_BARBER_STATE.breakWindows,
      ...(parsed.breakWindows ?? {}),
    },
  };
}

export function saveBarberState(state: BarberPersistedState): void {
  setStoredJson(BARBERS_STORAGE_KEY, state);
}

function findRosterDefaults(name: string, email: string) {
  const lowerEmail = email.toLowerCase();
  const lowerName = name.toLowerCase();
  return BARBER_ROSTER.find(
    (r) =>
      r.email.toLowerCase() === lowerEmail ||
      r.name.toLowerCase() === lowerName
  );
}

export function mapBackendBarberToProfile(
  item: BackendBarberItem
): BarberProfileInfo {
  const defaults = findRosterDefaults(item.name, item.email);
  const exp = item.experience ?? 0;
  const spec = item.specialization || defaults?.specialization || "General Styling";

  return {
    id: item._id,
    backendId: item._id,
    name: item.name,
    email: item.email,
    phone: item.mobile || defaults?.phone || "",
    role: defaults?.role ?? "Stylist",
    experience: exp,
    specialization: spec,
    rating: defaults?.rating ?? 4.8,
    avatar: defaults?.avatar ?? "",
    bio:
      defaults?.bio ??
      `Specialized in ${spec} with ${exp} year${exp === 1 ? "" : "s"} of experience.`,
    isAvailable: item.isAvailable,
  };
}

// GET /api/barbers (Authenticated)
export async function fetchBarbersApi(): Promise<BarberProfileInfo[]> {
  const response = await api.get<GetBarbersApiResponse>("/barbers");
  return response.data.data.map((item) => mapBackendBarberToProfile(item));
}

// POST /api/barbers (Admin only)
export async function createBarberApi(
  payload: CreateBarberPayload
): Promise<{ barber: BarberProfileInfo; message: string }> {
  const response = await api.post<CreateBarberApiResponse>("/barbers", payload);
  return {
    barber: mapBackendBarberToProfile(response.data.data),
    message: response.data.message,
  };
}

// PUT /api/barbers/:id (Admin only)
export async function updateBarberApi(
  id: string,
  payload: UpdateBarberPayload
): Promise<{ barber: BarberProfileInfo; message: string }> {
  const response = await api.put<UpdateBarberApiResponse>(
    `/barbers/${id}`,
    payload
  );
  return {
    barber: mapBackendBarberToProfile(response.data.data),
    message: response.data.message,
  };
}

// DELETE /api/barbers/:id (Admin only)
export async function deleteBarberApi(
  id: string
): Promise<{ id: string; message: string }> {
  const response = await api.delete<DeleteBarberApiResponse>(`/barbers/${id}`);
  return {
    id,
    message: response.data.message,
  };
}
