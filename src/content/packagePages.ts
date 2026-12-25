import type { PackageSlug } from "@/content/packages";

export type PagePhoto = {
  src: string;
  small: string;
  alt: string;
  focus: string;
  focusWide: string;
};

export type PackagePageContent = {
  hero: PagePhoto;
  side: PagePhoto;
  wide: PagePhoto;
  fact: { value: string; text: string };
  lead: number[];
  word?: { title: string; paragraphs: string[] };
};

export const packagePages: Record<PackageSlug, PackagePageContent> = {
  "online-coaching": {
    hero: {
      src: "/images/paket-coaching.webp",
      small: "/images/paket-coaching-sm.webp",
      alt: "Adnan Gosto u teretani",
      focus: "50% 34%",
      focusWide: "50% 40%",
    },
    side: {
      src: "/images/om-klupa.webp",
      small: "/images/om-klupa-sm.webp",
      alt: "Adnan Gosto na treningu",
      focus: "50% 32%",
      focusWide: "50% 40%",
    },
    wide: {
      src: "/images/om-sprava.webp",
      small: "/images/om-sprava-sm.webp",
      alt: "Adnan Gosto uz spravu",
      focus: "42% 30%",
      focusWide: "50% 30%",
    },
    fact: {
      value: "7 dana",
      text: "između dva check-ina. Plan se mijenja čim tijelo krene drugačije.",
    },
    lead: [0, 1],
    word: {
      title: "Više od 15 godina rada s klijentima",
      paragraphs: [
        "U teretanu sam prvi put ušao 2008. Već 2011. javljali su mi se prvi ljudi za plan treninga i prehrane i to je postao posao od kojeg živim.",
        "S rekreativcima sam napravio transformacije i u najtežim uvjetima. Danas sustav slažem tako da radi za svakoga, uz posao i obveze.",
      ],
    },
  },
  "paket-12-tjedana": {
    hero: {
      src: "/images/paket-12.webp",
      small: "/images/paket-12-sm.webp",
      alt: "Adnan Gosto na treningu",
      focus: "40% 12%",
      focusWide: "50% 14%",
    },
    side: {
      src: "/images/om-majica-lg.webp",
      small: "/images/om-majica-sm.webp",
      alt: "Adnan Gosto u teretani",
      focus: "50% 24%",
      focusWide: "50% 30%",
    },
    wide: {
      src: "/images/om-sjedi-lg.webp",
      small: "/images/om-sjedi-sm.webp",
      alt: "Adnan Gosto raširenih ruku",
      focus: "50% 30%",
      focusWide: "50% 30%",
    },
    fact: {
      value: "3 check-ina",
      text: "u 12 tjedana. Plan složen oko navika kojih se ne želiš odreći.",
    },
    lead: [0, 1],
  },
  "coaching-i-edukacija": {
    hero: {
      src: "/images/paket-edukacija.webp",
      small: "/images/paket-edukacija-sm.webp",
      alt: "Adnan Gosto u teretani",
      focus: "50% 18%",
      focusWide: "50% 22%",
    },
    side: {
      src: "/images/om-portret-lg.webp",
      small: "/images/om-portret-sm.webp",
      alt: "Adnan Gosto",
      focus: "50% 30%",
      focusWide: "50% 40%",
    },
    wide: {
      src: "/images/om-prica.webp",
      small: "/images/om-prica-sm.webp",
      alt: "Adnan Gosto",
      focus: "50% 40%",
      focusWide: "50% 42%",
    },
    fact: {
      value: "2 u 1",
      text: "Coaching i edukacija u istoj cijeni, na tebi ili na tvom klijentu.",
    },
    lead: [0, 1],
  },
  "natjecateljske-pripreme": {
    hero: {
      src: "/images/paket-natjecanje.webp",
      small: "/images/paket-natjecanje-sm.webp",
      alt: "Natjecatelj na pozornici",
      focus: "50% 30%",
      focusWide: "50% 32%",
    },
    side: {
      src: "/images/om-bocno.jpg",
      small: "/images/om-bocno-sm.webp",
      alt: "Adnan Gosto u natjecateljskoj pozi",
      focus: "50% 30%",
      focusWide: "50% 30%",
    },
    wide: {
      src: "/images/om-krov-siroko-lg.webp",
      small: "/images/om-krov-siroko-sm.webp",
      alt: "Adnan Gosto u natjecateljskoj pozi na krovu",
      focus: "58% 40%",
      focusWide: "50% 40%",
    },
    fact: { value: "4 pro karte", text: "osvojene s mojim natjecateljima." },
    lead: [1],
    word: {
      title: "Iskustvo s pozornice, ne iz knjige",
      paragraphs: [
        "Kao trener, sa svojim natjecateljima osvojio sam sve što se u amaterskom bodybuildingu moglo osvojiti, od državnih prvenstava do svjetskog prvenstva, Arnold Classica i pro karata.",
        "Isti put sam prošao i sam. Četiri puta zaredom bio sam apsolutni prvak BiH, a od 2021. sam IFBB Pro.",
      ],
    },
  },
};
