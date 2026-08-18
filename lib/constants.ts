import type { MotionType, MusicOption, StockPhoto, VoiceOption } from "@/lib/types";

export const STORAGE_KEY = "animal-stories-studio:v1";
export const SIDEBAR_KEY = "animal-stories-studio:sidebar";

export const VOICES: VoiceOption[] = [
  {
    id: "uk-female-calm",
    label: "Олена · спокійна",
    language: "uk",
    description: "М’який жіночий голос для нічних історій",
  },
  {
    id: "uk-male-warm",
    label: "Тарас · теплий",
    language: "uk",
    description: "Низький теплий тембр, як у документаліста",
  },
  {
    id: "uk-female-story",
    label: "Марія · оповідачка",
    language: "uk",
    description: "Жива розповідь із легкими паузами",
  },
  {
    id: "en-male-nature",
    label: "Arthur · nature",
    language: "en",
    description: "English wildlife-documentary tone",
  },
];

export const MUSIC_TRACKS: MusicOption[] = [
  { id: "none", label: "Без музики", description: "Тільки голос" },
  { id: "calm-piano", label: "Спокійне піано", description: "Тиха клавішна підкладка" },
  { id: "soft-strings", label: "М’які струнні", description: "Легкі смичкові" },
  { id: "forest-ambient", label: "Лісовий ембієнт", description: "Шум крони й низький дрон" },
  { id: "gentle-acoustic", label: "Ніжна акустика", description: "Гітара без ударних" },
  { id: "night-crickets", label: "Нічні цвіркуни", description: "Польова ніч, дуже тихо" },
];

export const MOTION_OPTIONS: {
  type: MotionType;
  label: string;
  hint: string;
}[] = [
  { type: "ken-burns", label: "Ken Burns", hint: "Наближення з легким паном" },
  { type: "zoom-in", label: "Наближення", hint: "Повільний zoom in" },
  { type: "zoom-out", label: "Віддалення", hint: "Повільний zoom out" },
  { type: "pan-left", label: "Пан ліворуч", hint: "Камера їде вліво" },
  { type: "pan-right", label: "Пан праворуч", hint: "Камера їде вправо" },
  { type: "pan-up", label: "Пан вгору", hint: "Камера піднімається" },
];

export const STOCK_PHOTOS: StockPhoto[] = [
  {
    id: "fox-snow",
    url: "https://images.unsplash.com/photo-1474514012253-ddacc999dcb3?auto=format&fit=crop&w=1600&q=80",
    alt: "Руда лисиця в снігу",
    tags: ["fox", "snow", "winter", "forest"],
    credit: "Unsplash",
  },
  {
    id: "fox-close",
    url: "https://images.unsplash.com/photo-1516934028520-3d4a31c90c46?auto=format&fit=crop&w=1600&q=80",
    alt: "Лисиця великим планом",
    tags: ["fox", "portrait", "forest"],
    credit: "Unsplash",
  },
  {
    id: "wolf-look",
    url: "https://images.unsplash.com/photo-1602491453631-e2a5ad90a97c?auto=format&fit=crop&w=1600&q=80",
    alt: "Вовк дивиться в камеру",
    tags: ["wolf", "night", "forest"],
    credit: "Unsplash",
  },
  {
    id: "wolf-snow",
    url: "https://images.unsplash.com/photo-1564466809058-bf4114d55352?auto=format&fit=crop&w=1600&q=80",
    alt: "Вовк у зимовому лісі",
    tags: ["wolf", "snow", "winter"],
    credit: "Unsplash",
  },
  {
    id: "owl-branch",
    url: "https://images.unsplash.com/photo-1543549790-8b5f4a028cfb?auto=format&fit=crop&w=1600&q=80",
    alt: "Сова на гілці",
    tags: ["owl", "night", "forest", "bird"],
    credit: "Unsplash",
  },
  {
    id: "owl-snow",
    url: "https://images.unsplash.com/photo-1612024782955-49fae79e42bb?auto=format&fit=crop&w=1600&q=80",
    alt: "Біла сова",
    tags: ["owl", "snow", "bird", "winter"],
    credit: "Unsplash",
  },
  {
    id: "deer-field",
    url: "https://images.unsplash.com/photo-1484406566174-9da000fda645?auto=format&fit=crop&w=1600&q=80",
    alt: "Олень у полі",
    tags: ["deer", "forest", "field"],
    credit: "Unsplash",
  },
  {
    id: "deer-forest",
    url: "https://images.unsplash.com/photo-1544985361-b420d7a77043?auto=format&fit=crop&w=1600&q=80",
    alt: "Олень серед дерев",
    tags: ["deer", "forest"],
    credit: "Unsplash",
  },
  {
    id: "bear-river",
    url: "https://images.unsplash.com/photo-1589656966895-2f33e7653819?auto=format&fit=crop&w=1600&q=80",
    alt: "Ведмідь біля води",
    tags: ["bear", "river", "water"],
    credit: "Unsplash",
  },
  {
    id: "bear-grass",
    url: "https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?auto=format&fit=crop&w=1600&q=80",
    alt: "Ведмідь у траві",
    tags: ["bear", "forest"],
    credit: "Unsplash",
  },
  {
    id: "rabbit-snow",
    url: "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=1600&q=80",
    alt: "Кролик",
    tags: ["rabbit", "snow", "winter"],
    credit: "Unsplash",
  },
  {
    id: "squirrel",
    url: "https://images.unsplash.com/photo-1507666405895-422eee7d517b?auto=format&fit=crop&w=1600&q=80",
    alt: "Білка з горіхом",
    tags: ["squirrel", "forest"],
    credit: "Unsplash",
  },
  {
    id: "horse-run",
    url: "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=1600&q=80",
    alt: "Коні біжать",
    tags: ["horse", "field"],
    credit: "Unsplash",
  },
  {
    id: "eagle",
    url: "https://images.unsplash.com/photo-1611689342804-014396491dfc?auto=format&fit=crop&w=1600&q=80",
    alt: "Орел у польоті",
    tags: ["eagle", "bird", "sky"],
    credit: "Unsplash",
  },
  {
    id: "swan",
    url: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1600&q=80",
    alt: "Лебідь на воді",
    tags: ["swan", "bird", "water", "river"],
    credit: "Unsplash",
  },
  {
    id: "forest-path",
    url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80",
    alt: "Стежка в зеленому лісі",
    tags: ["forest", "path", "green"],
    credit: "Unsplash",
  },
  {
    id: "winter-forest",
    url: "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?auto=format&fit=crop&w=1600&q=80",
    alt: "Зимовий ліс у тумані",
    tags: ["forest", "snow", "winter", "fog"],
    credit: "Unsplash",
  },
  {
    id: "night-forest",
    url: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1600&q=80",
    alt: "Нічний ліс",
    tags: ["forest", "night"],
    credit: "Unsplash",
  },
  {
    id: "snow-trees",
    url: "https://images.unsplash.com/photo-1483664852095-d6cc6870702d?auto=format&fit=crop&w=1600&q=80",
    alt: "Засніжені ялини",
    tags: ["snow", "winter", "forest"],
    credit: "Unsplash",
  },
  {
    id: "river",
    url: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1600&q=80",
    alt: "Гірська річка",
    tags: ["river", "water", "forest"],
    credit: "Unsplash",
  },
  {
    id: "birds-sky",
    url: "https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=1600&q=80",
    alt: "Птахи на гілці",
    tags: ["bird", "forest"],
    credit: "Unsplash",
  },
  {
    id: "hedgehog",
    url: "https://images.unsplash.com/photo-1543604501-6d53b1a81758?auto=format&fit=crop&w=1600&q=80",
    alt: "Їжак",
    tags: ["hedgehog", "forest"],
    credit: "Unsplash",
  },
];

export const STOCK_TAGS = Array.from(
  new Set(STOCK_PHOTOS.flatMap((photo) => photo.tags)),
).sort();
