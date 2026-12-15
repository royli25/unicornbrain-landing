import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["geist"],
  // The site is one page. The old setup page may still be linked from somewhere.
  redirects: async () => [{ source: "/download", destination: "/", permanent: false }],
};

export default config;
