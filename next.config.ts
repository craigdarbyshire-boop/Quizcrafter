import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sent Packing is a self-contained board game page, separate from the quiz.
  async rewrites() {
    return [{ source: "/sent-packing", destination: "/sent-packing/index.html" }];
  },
};

export default nextConfig;
