import type {
  TimeSlotItem,
  WeekDay,
  WeeklyTimeSlots,
} from "../types/appointment.types";
import type {
  BarberPersistedState,
  BarberProfileInfo,
  BarberReviewItem,
} from "../types/barber.types";

export const APPOINTMENTS_STORAGE_KEY = "stylecraft_appointments";
export const SERVICES_STORAGE_KEY = "stylecraft_services";
export const BARBERS_STORAGE_KEY = "stylecraft_barbers";
export const SLOTS_STORAGE_KEY = "stylecraft_time_slots";
export const AUTH_STORAGE_KEY = "stylecraft_auth";
export const AUTH_TOKEN_STORAGE_KEY = "stylecraft_token";
export const USERS_STORAGE_KEY = "stylecraft_users";
export const READ_NOTIFICATIONS_KEY = "stylecraft_read_notifications";

export const BARBER_ROSTER: BarberProfileInfo[] = [
  {
    id: 1,
    name: "Arun",
    email: "arun@stylecraft.com",
    phone: "9876543201",
    role: "Master Barber",
    experience: 5,
    specialization: "Classic Haircuts",
    rating: 4.8,
    avatar: "/images/barbers/arun.jpg",
    bio: "Precision fades, classic scissor cuts, and luxury hot-towel grooming.",
  },
  {
    id: 2,
    name: "Rahul",
    email: "rahul@stylecraft.com",
    phone: "9876543202",
    role: "Beard Specialist",
    experience: 4,
    specialization: "Beard Styling",
    rating: 4.7,
    avatar: "/images/barbers/rahul.jpg",
    bio: "Sharp razor sculpting, beard conditioning, and modern fades.",
  },
  {
    id: 3,
    name: "Karthik",
    email: "karthik@stylecraft.com",
    phone: "9876543203",
    role: "Senior Stylist",
    experience: 7,
    specialization: "Hair Styling",
    rating: 4.9,
    avatar: "/images/barbers/karthik.jpg",
    bio: "Editorial hair styling, textured crops, and bespoke grooming consultations.",
  },
  {
    id: 4,
    name: "Vijay",
    email: "vijay@stylecraft.com",
    phone: "9876543204",
    role: "Grooming Expert",
    experience: 3,
    specialization: "Premium Grooming",
    rating: 4.6,
    avatar: "/images/barbers/vijay.jpg",
    bio: "Complete grooming packages, scalp treatments, and relaxing facials.",
  },
];

export const BARBER_AVATARS: Record<string, string> = Object.fromEntries(
  BARBER_ROSTER.map((b) => [b.name, b.avatar])
);

export const DEFAULT_BARBER_STATE: BarberPersistedState = {
  activeBarber: "Arun",
  availabilityMap: {
    Arun: true,
    Rahul: true,
    Karthik: true,
    Vijay: true,
  },
  breakWindows: {
    Arun: "1:30 PM – 2:15 PM",
    Rahul: "1:30 PM – 2:15 PM",
    Karthik: "1:30 PM – 2:15 PM",
    Vijay: "1:30 PM – 2:15 PM",
  },
};

export const DEFAULT_BARBER_REVIEWS: BarberReviewItem[] = [
  {
    id: "seed-1",
    barberName: "Arun",
    customerName: "Kumar",
    service: "Classic Haircut",
    rating: 5,
    comment: "Sharp scissor cut and very clean finish. Highly recommended!",
    date: "2026-12-05",
  },
  {
    id: "seed-2",
    barberName: "Arun",
    customerName: "Vignesh",
    service: "Haircut + Beard",
    rating: 5,
    comment: "Punctual, friendly, and nailed the fade.",
    date: "2026-12-03",
  },
  {
    id: "seed-3",
    barberName: "Rahul",
    customerName: "Sathish",
    service: "Beard Trim",
    rating: 5,
    comment: "Best beard sculpting in town, super clean razor work.",
    date: "2026-12-04",
  },
  {
    id: "seed-4",
    barberName: "Rahul",
    customerName: "Praveen",
    service: "Haircut + Beard",
    rating: 4,
    comment: "Great styling advice and smooth trim.",
    date: "2026-12-01",
  },
  {
    id: "seed-5",
    barberName: "Karthik",
    customerName: "Vignesh",
    service: "Hair Styling",
    rating: 5,
    comment: "Loved the textured crop styling. Lasted all week!",
    date: "2026-12-06",
  },
  {
    id: "seed-6",
    barberName: "Vijay",
    customerName: "Kumar",
    service: "Premium Grooming",
    rating: 5,
    comment: "Relaxing spa and grooming combo, felt refreshed.",
    date: "2026-12-02",
  },
];

export const WEEK_DAYS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;

export const WEEK_DAY_LABELS: Record<WeekDay, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

export const DEFAULT_TIME_SLOTS: TimeSlotItem[] = [
  { id: 1, label: "09:00 AM", enabled: true },
  { id: 2, label: "10:00 AM", enabled: true },
  { id: 3, label: "11:00 AM", enabled: true },
  { id: 4, label: "12:00 PM", enabled: true },
  { id: 5, label: "02:00 PM", enabled: true },
  { id: 6, label: "03:00 PM", enabled: true },
  { id: 7, label: "04:00 PM", enabled: true },
  { id: 8, label: "05:00 PM", enabled: true },
];

export const DEFAULT_WEEKLY_SLOTS: WeeklyTimeSlots = {
  Mon: DEFAULT_TIME_SLOTS.map((s) => ({ ...s })),
  Tue: DEFAULT_TIME_SLOTS.map((s) => ({ ...s })),
  Wed: DEFAULT_TIME_SLOTS.map((s) => ({ ...s })),
  Thu: DEFAULT_TIME_SLOTS.map((s) => ({ ...s })),
  Fri: DEFAULT_TIME_SLOTS.map((s) => ({ ...s })),
  Sat: DEFAULT_TIME_SLOTS.map((s) => ({ ...s })),
  Sun: DEFAULT_TIME_SLOTS.map((s) => ({ ...s })),
};

