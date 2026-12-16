export type ServiceGender = "Men" | "Women";
export type ServiceCategory = "Hair" | "Beard" | "Spa & Care" | "Packages";

export interface ServiceItem {
  id: number | string;
  backendId?: string;
  name: string;
  gender: ServiceGender;
  category: ServiceCategory;
  tag: string;
  description: string;
  duration: string;
  durationMinutes?: number;
  price: number;
  coverImage?: string;
  isActive?: boolean;
}

export const services: ServiceItem[] = [
  // Men's Services
  {
    id: 1,
    name: "Classic Haircut",
    gender: "Men",
    category: "Hair",
    tag: "Most Popular",
    description: "A clean and stylish haircut for everyday confidence.",
    duration: "30 min",
    price: 250,
    coverImage: "/images/services/classic-haircut.jpg",
  },
  {
    id: 2,
    name: "Beard Trim",
    gender: "Men",
    category: "Beard",
    tag: "Precision",
    description: "Keep your beard neat, clean and perfectly shaped.",
    duration: "20 min",
    price: 150,
    coverImage: "/images/services/beard-trim.jpg",
  },
  {
    id: 3,
    name: "Haircut + Beard",
    gender: "Men",
    category: "Packages",
    tag: "Best Value",
    description: "Get a complete grooming experience.",
    duration: "45 min",
    price: 350,
    coverImage: "/images/services/haircut-beard.jpg",
  },
  {
    id: 4,
    name: "Hair Styling",
    gender: "Men",
    category: "Hair",
    tag: "Trending",
    description: "Professional styling for your perfect look.",
    duration: "30 min",
    price: 200,
    coverImage: "/images/services/hair-styling.jpg",
  },
  {
    id: 5,
    name: "Hair Wash",
    gender: "Men",
    category: "Hair",
    tag: "Refreshing",
    description: "Refresh your hair with a relaxing wash.",
    duration: "15 min",
    price: 100,
    coverImage: "/images/services/hair-wash.jpg",
  },
  {
    id: 6,
    name: "Premium Grooming",
    gender: "Men",
    category: "Packages",
    tag: "Signature",
    description: "A complete premium grooming experience.",
    duration: "60 min",
    price: 500,
    coverImage: "/images/services/premium-grooming.jpg",
  },

  // Women's Services
  {
    id: 7,
    name: "Layer & Feather Cut",
    gender: "Women",
    category: "Hair",
    tag: "Most Popular",
    description: "Soft face-framing layers tailored to your hair texture.",
    duration: "45 min",
    price: 450,
  },
  {
    id: 8,
    name: "Blowdry & Silk Styling",
    gender: "Women",
    category: "Hair",
    tag: "Trending",
    description: "Smooth bouncy blowdry with lasting salon shine.",
    duration: "35 min",
    price: 350,
  },
  {
    id: 9,
    name: "Keratin Hair Spa",
    gender: "Women",
    category: "Spa & Care",
    tag: "Repair",
    description: "Deep nourishing keratin ritual for frizz-free hair.",
    duration: "60 min",
    price: 900,
  },
  {
    id: 10,
    name: "Global Hair Coloring",
    gender: "Women",
    category: "Hair",
    tag: "Studio Pro",
    description: "Rich ammonia-free shade application with gloss finish.",
    duration: "90 min",
    price: 1500,
  },
  {
    id: 11,
    name: "Gold Glow Facial",
    gender: "Women",
    category: "Spa & Care",
    tag: "Radiance",
    description: "Illuminating facial massage for smooth, radiant skin.",
    duration: "50 min",
    price: 800,
  },
  {
    id: 12,
    name: "Bridal & Party Makeover",
    gender: "Women",
    category: "Packages",
    tag: "Signature",
    description: "Complete hairstyling and finish for special occasions.",
    duration: "90 min",
    price: 1800,
  },
];

