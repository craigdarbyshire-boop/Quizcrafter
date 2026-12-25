import type { NextConfig } from "next";

// Craig's Games: the home page and the stand-alone games are plain pages in /public.
// To add one, put it in public/<name>/index.html, add its name here, and add a box in public/craigs-games/index.html.
const standalone = ["barmy-battles", "doodle-dash", "altofts-challenge", "barmy-golf", "sent-packing", "noughts-and-crosses"];

const nextConfig: NextConfig = {
  async redirects() {
    // the cricket game's first address
    return [{ source: "/craigs-cricket", destination: "/altofts-challenge", permanent: false }];
  },
  async rewrites() {
    return [
      { source: "/", destination: "/craigs-games/index.html" },
      ...standalone.map((name) => ({ source: `/${name}`, destination: `/${name}/index.html` })),
    ];
  },
};

export default nextConfig;
