import type {
  Appointment,
  CancelledByRole,
  TimeSlotItem,
  WeekDay,
  WeeklyTimeSlots,
} from "../types/appointment.types";
import type { BarberReviewItem } from "../types/barber.types";
import type { GeoLocationCoords } from "../types/user.types";
import { DEFAULT_BARBER_REVIEWS } from "./constants";

export function getStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function setStoredJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function removeStoredKey(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export function getSlotsForDate(
  weeklySlots: WeeklyTimeSlots,
  dateOverrides: Record<string, TimeSlotItem[]>,
  isoDate: string,
  day: WeekDay
): TimeSlotItem[] {
  if (isoDate && dateOverrides[isoDate]) {
    return dateOverrides[isoDate];
  }
  return weeklySlots[day] ?? [];
}

export function getBarberReviews(
  barberName: string,
  appointments: Appointment[]
): BarberReviewItem[] {
  const liveReviews: BarberReviewItem[] = [...appointments]
    .reverse()
    .filter((a) => a.barber === barberName && typeof a.rating === "number")
    .map((a) => ({
      id: a.id,
      barberName: a.barber,
      customerName: a.customerName || "Customer",
      service: a.service,
      rating: a.rating as number,
      comment: a.review || "Rated this grooming session.",
      date: a.ratedAt || a.date,
    }));

  const seeded = DEFAULT_BARBER_REVIEWS.filter(
    (r) => r.barberName === barberName
  );

  return [...liveReviews, ...seeded];
}

export function getBarberAverageRating(
  barberName: string,
  baseRating: number,
  appointments: Appointment[]
): { rating: number; reviewCount: number } {
  const liveRated = appointments.filter(
    (a) => a.barber === barberName && typeof a.rating === "number"
  );
  const allReviews = getBarberReviews(barberName, appointments);
  if (liveRated.length === 0) {
    return { rating: baseRating, reviewCount: allReviews.length };
  }
  const baseWeight = 3;
  const totalScore =
    baseRating * baseWeight +
    liveRated.reduce((sum, a) => sum + (a.rating ?? 0), 0);
  const avg =
    Math.round((totalScore / (baseWeight + liveRated.length)) * 10) / 10;
  return { rating: avg, reviewCount: allReviews.length };
}

export function formatCancelledByLabel(
  appointment: Appointment,
  viewer: CancelledByRole = "Customer"
): string {
  if (!appointment.cancelledBy) {
    return "Salon";
  }
  if (appointment.cancelledBy === "Customer") {
    return viewer === "Customer" ? "You (Customer)" : "Customer";
  }
  if (appointment.cancelledBy === "Admin") {
    return "Salon Admin";
  }
  return appointment.cancelledByName
    ? `Barber (${appointment.cancelledByName})`
    : "Barber";
}

export function buildGoogleMapsDirectionsUrl(
  address?: string,
  location?: GeoLocationCoords | null
): string | null {
  if (
    location &&
    typeof location.lat === "number" &&
    typeof location.lng === "number" &&
    Number.isFinite(location.lat) &&
    Number.isFinite(location.lng)
  ) {
    return `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;
  }
  const trimmed = address?.trim();
  if (trimmed) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(trimmed)}`;
  }
  return null;
}

export function getCurrentBrowserLocation(): Promise<GeoLocationCoords> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(
            new Error(
              "Location permission denied. You can type your house address manually."
            )
          );
          return;
        }
        reject(new Error("Unable to fetch current GPS location."));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

export function readFileAsCompressedDataUrl(
  file: File,
  maxWidth = 800,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Invalid image data"));
        return;
      }

      const rawDataUrl = reader.result;
      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        if (img.width <= maxWidth && file.size <= 200 * 1024) {
          resolve(rawDataUrl);
          return;
        }
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

