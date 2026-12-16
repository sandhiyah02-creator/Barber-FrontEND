import api from "./api";
import { services as defaultServices } from "../data/services";
import type {
  BackendServiceItem,
  CreateServicePayload,
  GetServicesApiResponse,
  PersistedSlotData,
  ServiceItem,
  ServiceMutationApiResponse,
  TimeSlotItem,
  UpdateServicePayload,
  WeekDay,
} from "../types/appointment.types";
import {
  DEFAULT_TIME_SLOTS,
  DEFAULT_WEEKLY_SLOTS,
  SERVICES_STORAGE_KEY,
  SLOTS_STORAGE_KEY,
  WEEK_DAYS,
} from "../utils/constants";
import {
  createWeekFromSlots,
  normalizeAndSortSlots,
} from "../utils/dateUtils";
import { getStoredJson, setStoredJson } from "../utils/helpers";

export function parseDurationMinutes(input: string | number): number {
  if (typeof input === "number") {
    return Number.isFinite(input) && input >= 1 ? Math.round(input) : 30;
  }
  const match = String(input).match(/\d+/);
  if (!match) return 30;
  const parsed = Number(match[0]);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 30;
}

export function loadServices(): ServiceItem[] {
  const parsed = getStoredJson<unknown>(SERVICES_STORAGE_KEY, defaultServices);
  return Array.isArray(parsed) && parsed.length > 0
    ? (parsed as ServiceItem[])
    : defaultServices;
}

export function saveServices(services: ServiceItem[]): void {
  setStoredJson(SERVICES_STORAGE_KEY, services);
}

export function mapBackendServiceToItem(
  item: BackendServiceItem,
  existingList: ServiceItem[] = loadServices()
): ServiceItem {
  const lowerName = item.name.trim().toLowerCase();
  const cachedMatch = existingList.find(
    (s) =>
      s.backendId === item._id ||
      String(s.id) === item._id ||
      s.name.trim().toLowerCase() === lowerName
  );
  const seedMatch = defaultServices.find(
    (s) => s.name.trim().toLowerCase() === lowerName
  );

  return {
    id: item._id,
    backendId: item._id,
    name: item.name,
    gender: cachedMatch?.gender ?? seedMatch?.gender ?? "Men",
    category: cachedMatch?.category ?? seedMatch?.category ?? "Hair",
    tag: cachedMatch?.tag ?? seedMatch?.tag ?? "Popular",
    description:
      item.description ||
      cachedMatch?.description ||
      seedMatch?.description ||
      "Professional salon treatment tailored to your style.",
    duration: `${item.duration} min`,
    durationMinutes: item.duration,
    price: item.price,
    coverImage: cachedMatch?.coverImage ?? seedMatch?.coverImage,
    isActive: item.isActive,
  };
}

// GET /api/services (Authenticated)
export async function fetchServicesApi(
  existingList?: ServiceItem[]
): Promise<ServiceItem[]> {
  const response = await api.get<GetServicesApiResponse>("/services");
  return response.data.data.map((item) =>
    mapBackendServiceToItem(item, existingList)
  );
}

// POST /api/services (Admin only)
export async function createServiceApi(
  payload: CreateServicePayload,
  uiMeta?: Partial<ServiceItem>
): Promise<{ service: ServiceItem; message: string }> {
  const response = await api.post<ServiceMutationApiResponse>(
    "/services",
    payload
  );
  const mapped = mapBackendServiceToItem(response.data.data);
  return {
    service: {
      ...mapped,
      ...(uiMeta?.gender ? { gender: uiMeta.gender } : {}),
      ...(uiMeta?.category ? { category: uiMeta.category } : {}),
      ...(uiMeta?.tag ? { tag: uiMeta.tag } : {}),
      ...(uiMeta?.coverImage ? { coverImage: uiMeta.coverImage } : {}),
    },
    message: response.data.message,
  };
}

// PUT /api/services/:id (Admin only)
export async function updateServiceApi(
  id: string,
  payload: UpdateServicePayload,
  uiMeta?: Partial<ServiceItem>
): Promise<{ service: ServiceItem; message: string }> {
  const response = await api.put<ServiceMutationApiResponse>(
    `/services/${id}`,
    payload
  );
  const mapped = mapBackendServiceToItem(response.data.data);
  return {
    service: {
      ...mapped,
      ...(uiMeta?.gender ? { gender: uiMeta.gender } : {}),
      ...(uiMeta?.category ? { category: uiMeta.category } : {}),
      ...(uiMeta?.tag ? { tag: uiMeta.tag } : {}),
      ...(uiMeta?.coverImage !== undefined
        ? { coverImage: uiMeta.coverImage }
        : {}),
    },
    message: response.data.message,
  };
}

// DELETE /api/services/:id (Admin only)
export async function deleteServiceApi(
  id: string
): Promise<{ id: string; message: string }> {
  const response = await api.delete<ServiceMutationApiResponse>(
    `/services/${id}`
  );
  return {
    id,
    message: response.data.message,
  };
}

export function loadTimeSlots(): PersistedSlotData {
  const parsed = getStoredJson<unknown>(SLOTS_STORAGE_KEY, null);
  if (!parsed) {
    return { weeklySlots: DEFAULT_WEEKLY_SLOTS, dateOverrides: {} };
  }

  // Migrate legacy flat TimeSlotItem[] to all 7 days
  if (Array.isArray(parsed)) {
    return {
      weeklySlots:
        parsed.length > 0
          ? createWeekFromSlots(parsed as TimeSlotItem[])
          : DEFAULT_WEEKLY_SLOTS,
      dateOverrides: {},
    };
  }

  if (typeof parsed === "object") {
    const obj = parsed as {
      weeklySlots?: Partial<Record<WeekDay, TimeSlotItem[]>>;
      dateOverrides?: Record<string, TimeSlotItem[]>;
    } & Partial<Record<WeekDay, TimeSlotItem[]>>;

    const rawWeek = obj.weeklySlots ?? obj;
    const weeklySlots = { ...DEFAULT_WEEKLY_SLOTS };
    for (const day of WEEK_DAYS) {
      const daySlots = rawWeek[day];
      weeklySlots[day] = Array.isArray(daySlots)
        ? normalizeAndSortSlots(daySlots)
        : DEFAULT_TIME_SLOTS.map((s) => ({ ...s }));
    }

    const rawOverrides = obj.dateOverrides ?? {};
    const dateOverrides: Record<string, TimeSlotItem[]> = {};
    for (const [iso, list] of Object.entries(rawOverrides)) {
      if (Array.isArray(list)) {
        dateOverrides[iso] = normalizeAndSortSlots(list);
      }
    }

    return { weeklySlots, dateOverrides };
  }

  return { weeklySlots: DEFAULT_WEEKLY_SLOTS, dateOverrides: {} };
}

export function saveTimeSlots(state: PersistedSlotData): void {
  setStoredJson(SLOTS_STORAGE_KEY, state);
}
