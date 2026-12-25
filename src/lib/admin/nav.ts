export type AdminNavItem = {
  href: string;
  label: string;
  icon: "home" | "inbox" | "images" | "package" | "text";
  match: string[];
};

export type Tab = { href: string; label: string };

export const adminNav: AdminNavItem[] = [
  { href: "/admin", label: "Početna", icon: "home", match: [] },
  { href: "/admin/prijave", label: "Prijave", icon: "inbox", match: ["/admin/prijave"] },
  {
    href: "/admin/transformacije",
    label: "Fotografije",
    icon: "images",
    match: ["/admin/transformacije", "/admin/fotografije"],
  },
  { href: "/admin/paketi", label: "Paketi", icon: "package", match: ["/admin/paketi"] },
  {
    href: "/admin/tekstovi",
    label: "Sajt",
    icon: "text",
    match: ["/admin/tekstovi", "/admin/sponzori"],
  },
];

export const photoTabs: Tab[] = [
  { href: "/admin/transformacije", label: "Transformacije" },
  { href: "/admin/fotografije", label: "Natjecatelji" },
  { href: "/admin/fotografije?galerija=o-meni", label: "O meni" },
];

export const packageTabs: Tab[] = [
  { href: "/admin/paketi", label: "Paketi" },
  { href: "/admin/paketi?tab=cjenik", label: "Ostale usluge" },
];

export const siteTabs: Tab[] = [
  { href: "/admin/tekstovi", label: "Naslovna" },
  { href: "/admin/tekstovi?tab=about", label: "O meni" },
  { href: "/admin/tekstovi?tab=athletes", label: "Natjecatelji" },
  { href: "/admin/tekstovi?tab=faq", label: "Česta pitanja" },
  { href: "/admin/tekstovi?tab=kontakt", label: "Kontakt i shop" },
  { href: "/admin/sponzori", label: "Sponzori" },
  { href: "/admin/tekstovi?tab=terms", label: "Opći uvjeti" },
];

export function isActive(pathname: string, item: AdminNavItem) {
  if (!item.match.length) return pathname === item.href;
  return item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
}
