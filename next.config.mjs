/** Plain Node server build (no platform-specific features), for Hostinger Node.js hosting. */
export default {
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },
  async redirects() {
    return [{ source: "/book", destination: "/signup", permanent: false },
      { source: "/contact-us", destination: "/about", permanent: false },
      { source: "/partner-program", destination: "/about", permanent: false },
      { source: "/careers", destination: "/about", permanent: false }];
  },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ] }];
  },
};
