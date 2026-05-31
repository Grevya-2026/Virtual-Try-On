export const BRAND = {
  name: "Grevya Technologies",
  established: "2024",
  tagline: "See how you look before you buy",
} as const;

export type GarmentId =
  | "saree"
  | "churidar"
  | "shirt"
  | "lehenga"
  | "full-outfit";

export interface Garment {
  id: GarmentId;
  /** Short label shown in headers / category tags */
  label: string;
  /** Emoji icon used on the selection cards */
  icon: string;
  /** One-line description shown on the selection card */
  description: string;
  /** Placement instruction handed to the image model */
  placement: string;
}

export const GARMENTS: Garment[] = [
  {
    id: "saree",
    label: "Saree",
    icon: "🥻",
    description: "Drapes diagonally from the left shoulder",
    placement:
      "Drape the saree diagonally across the torso starting from the left shoulder, " +
      "with the pleats falling naturally at the waist and the pallu over the left shoulder.",
  },
  {
    id: "churidar",
    label: "Churidar / Kurti",
    icon: "👘",
    description: "Centered on the torso, shoulders to hips",
    placement:
      "Place the churidar/kurti centered on the torso, covering from the shoulders down to the hips, " +
      "fitted naturally to the body.",
  },
  {
    id: "shirt",
    label: "T-Shirt / Shirt",
    icon: "👕",
    description: "Centered on the upper torso",
    placement:
      "Place the t-shirt/shirt centered on the upper torso, sitting naturally on the shoulders and chest.",
  },
  {
    id: "lehenga",
    label: "Lehenga / Skirt",
    icon: "👗",
    description: "Positioned from the waist downward",
    placement:
      "Position the lehenga/skirt from the waist downward, flaring naturally toward the floor.",
  },
  {
    id: "full-outfit",
    label: "Full Outfit",
    icon: "🧍",
    description: "Shoulder to knee",
    placement:
      "Fit the full outfit from the shoulders down to the knees, draped naturally over the whole body.",
  },
];

export function getGarment(id: GarmentId): Garment {
  const g = GARMENTS.find((x) => x.id === id);
  if (!g) throw new Error(`Unknown garment: ${id}`);
  return g;
}
