const configured = process.env.NEXT_PUBLIC_SITE_URL;

export const siteUrl =
  configured && !configured.includes("vercel.app")
    ? configured.replace(/\/$/, "")
    : process.env.NODE_ENV === "production"
      ? "https://adnangosto.com"
      : "http://localhost:3000";
