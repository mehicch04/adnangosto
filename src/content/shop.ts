export type ShopItem = {
  id: "kreatin" | "greens" | "abe" | "whey" | "shilajit" | "cink" | "glutamin";
  name: string;
  group: string;
  path: string;
};

export const shopItems: ShopItem[] = [
  {
    id: "kreatin",
    name: "Pure Creatine",
    group: "Kreatin",
    path: "/kategorija-proizvoda/kreatini/",
  },
  {
    id: "greens",
    name: "Critical Greens",
    group: "Zdravlje",
    path: "/kategorija-proizvoda/zdravlje-dobrobit/",
  },
  {
    id: "abe",
    name: "ABE Pre Workout",
    group: "Pre workout",
    path: "/kategorija-proizvoda/pre-workout/",
  },
  {
    id: "whey",
    name: "Critical Whey",
    group: "Proteini",
    path: "/kategorija-proizvoda/proteini/",
  },
  {
    id: "glutamin",
    name: "L Glutamine",
    group: "Aminokiseline",
    path: "/kategorija-proizvoda/aminokiseline/",
  },
  {
    id: "shilajit",
    name: "Himalayan Shilajit",
    group: "Zdravlje",
    path: "/kategorija-proizvoda/zdravlje-dobrobit/",
  },
  {
    id: "cink",
    name: "Zinc Citrate",
    group: "Vitamini i minerali",
    path: "/kategorija-proizvoda/vitamini-i-minerali/",
  },
];

export const shopStart = 5;
