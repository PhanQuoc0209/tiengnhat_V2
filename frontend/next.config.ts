import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  webpack(config) {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@designcodeio/threeui/style.css": path.resolve(__dirname, "src/shaders/threeui.css"),
      "@designcodeio/threeui": path.resolve(__dirname, "src/shaders/landing-pages/LandingPages.tsx"),
    };
    config.module.rules.push({
      resourceQuery: /raw/,
      type: "asset/source",
    });
    return config;
  },
  async redirects() {
    return [
      {
        source: '/n5',
        destination: '/courses/khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien',
        permanent: false,
      },
      {
        source: '/courses/n5',
        destination: '/courses/khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
