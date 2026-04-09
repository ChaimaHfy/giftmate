import type { OccasionSlug } from "./mockProducts";

// Type representing a premade gift box used in the mock catalog.
export type MockGiftBox = {
  id: string;
  slug: string;
  name: string;
  occasion: OccasionSlug;
  price: number;
  productIds: string[];
  shortDescription: string;
  imageKey: string;
  insideHighlights: string[];
};

// Mock data for premade gift boxes grouped by occasion.
export const mockGiftBoxes: MockGiftBox[] = [
  // Birthday
  {
    id: "box-birthday-her-1",
    slug: "birthday-soft-care-box",
    name: "Birthday Soft Care Box",
    occasion: "birthday",
    price: 49.9,
    productIds: ["prod-tea-set", "prod-candle", "prod-chocolate"],
    shortDescription: "A soft and elegant birthday selection with cosy self-care touches.",
    imageKey: "Birthday for her/Birth.her-1.jpg",
    // Short feature list shown to highlight what is inside the box.
    insideHighlights: [
      "Soft textile touch",
      "Relaxing candle accent",
      "Warm birthday self-care mood",
    ],
  },
  {
    id: "box-birthday-her-2",
    slug: "birthday-glow-box",
    name: "Birthday Glow Box",
    occasion: "birthday",
    price: 44.9,
    productIds: ["prod-candle", "prod-chocolate"],
    shortDescription: "A delicate birthday box designed for a warm and relaxing surprise.",
    imageKey: "Birthday for her/Birth.her-3.jpg",
    insideHighlights: [
      "Scented candle detail",
      "Sweet treat selection",
      "Elegant cosy birthday styling",
    ],
  },
  {
    id: "box-birthday-her-3",
    slug: "birthday-pamper-box",
    name: "Birthday Pamper Box",
    occasion: "birthday",
    price: 52.0,
    productIds: ["prod-tea-set", "prod-candle"],
    shortDescription: "A refined birthday gift for a peaceful pamper evening.",
    imageKey: "Birthday for her/Birth.her-5.jpg",
    insideHighlights: [
      "Pampering self-care touch",
      "Relaxing candle mood",
      "Elegant birthday presentation",
    ],
  },
  {
    id: "box-birthday-him-1",
    slug: "birthday-gentleman-box",
    name: "Birthday Gentleman Box",
    occasion: "birthday",
    price: 46.5,
    productIds: ["prod-notebook", "prod-chocolate"],
    shortDescription: "A modern birthday box with a stylish and masculine feel.",
    imageKey: "Birthday for him/Birth.him-1.jpg",
    insideHighlights: [
      "Stylish gift selection",
      "Masculine premium presentation",
      "Birthday surprise with character",
    ],
  },
  {
    id: "box-birthday-him-2",
    slug: "birthday-classic-box",
    name: "Birthday Classic Box",
    occasion: "birthday",
    price: 48.0,
    productIds: ["prod-notebook", "prod-candle"],
    shortDescription: "A balanced birthday selection with elegant and practical details.",
    imageKey: "Birthday for him/Birth.him-4.jpg",
    insideHighlights: [
      "Classic refined styling",
      "Practical premium touch",
      "Elegant birthday gift mood",
    ],
  },

  // Graduation
  {
    id: "box-grad-1",
    slug: "graduation-celebration-box",
    name: "Graduation Celebration Box",
    occasion: "graduation",
    price: 39.0,
    productIds: ["prod-notebook", "prod-chocolate"],
    shortDescription: "A celebratory gift box to mark a new academic achievement.",
    imageKey: "Graduation/Grad-1.jpg",
    insideHighlights: [
      "Celebration-inspired selection",
      "Academic milestone mood",
      "Elegant graduation keepsake touch",
    ],
  },
  {
    id: "box-grad-2",
    slug: "graduation-starter-box",
    name: "Graduation Starter Box",
    occasion: "graduation",
    price: 42.0,
    productIds: ["prod-notebook", "prod-candle"],
    shortDescription: "A thoughtful graduation gift for the next exciting chapter.",
    imageKey: "Graduation/Grad-3.jpg",
    insideHighlights: [
      "Fresh start inspiration",
      "Refined graduation presentation",
      "Meaningful new-chapter gift mood",
    ],
  },
  {
    id: "box-grad-3",
    slug: "graduation-memory-box",
    name: "Graduation Memory Box",
    occasion: "graduation",
    price: 45.5,
    productIds: ["prod-notebook", "prod-tea-set"],
    shortDescription: "A warm and memorable graduation box for a meaningful celebration.",
    imageKey: "Graduation/Grad-5.jpg",
    insideHighlights: [
      "Memorable graduation keepsake feel",
      "Warm celebratory mood",
      "Thoughtful elegant arrangement",
    ],
  },

  // Relax
  {
    id: "box-relax-1",
    slug: "relax-evening-box",
    name: "Relax Evening Box",
    occasion: "relax",
    price: 45.0,
    productIds: ["prod-tea-set", "prod-candle"],
    shortDescription: "Perfect for slow evenings and self-care rituals.",
    imageKey: "Relax & Self care/R&S-1.jpg",
    insideHighlights: [
      "Slow evening comfort",
      "Soft self-care atmosphere",
      "Relaxing home ritual mood",
    ],
  },
  {
    id: "box-relax-2",
    slug: "relax-spa-box",
    name: "Relax Spa Box",
    occasion: "relax",
    price: 47.9,
    productIds: ["prod-candle", "prod-tea-set"],
    shortDescription: "A calming box inspired by spa moments at home.",
    imageKey: "Relax & Self care/R&S-3.jpg",
    insideHighlights: [
      "Home spa inspiration",
      "Calming wellness touch",
      "Soft relaxing presentation",
    ],
  },
  {
    id: "box-relax-3",
    slug: "relax-serenity-box",
    name: "Relax Serenity Box",
    occasion: "relax",
    price: 43.5,
    productIds: ["prod-candle", "prod-chocolate"],
    shortDescription: "A serene gift box for quiet moments and gentle self-care.",
    imageKey: "Relax & Self care/R&S-5.jpg",
    insideHighlights: [
      "Quiet self-care moment",
      "Gentle comforting touch",
      "Serene relaxing mood",
    ],
  },
];