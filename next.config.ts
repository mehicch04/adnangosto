import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  experimental: {
    inlineCss: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: supabaseHost
      ? [
          {
            protocol: "https",
            hostname: supabaseHost,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/cjenovnik", destination: "/cjenik", permanent: true },
      {
        source: "/prijava/klasicni-coaching",
        destination: "/prijava/online-coaching",
        permanent: true,
      },
      {
        source: "/prijava/edukacija-za-trenere",
        destination: "/prijava/coaching-i-edukacija",
        permanent: true,
      },
      ...[
        ["paket-12-sedmica", "paket-12-tjedana"],
        ["takmicarske-pripreme", "natjecateljske-pripreme"],
      ].flatMap(([from, to]) => [
        { source: `/paketi/${from}`, destination: `/paketi/${to}`, permanent: true },
        { source: `/prijava/${from}`, destination: `/prijava/${to}`, permanent: true },
      ]),
      { source: "/paketi", destination: "/#suradnja", permanent: false },
      { source: "/prijava", destination: "/#suradnja", permanent: false },
    ];
  },
};

export default withBotId(nextConfig);
