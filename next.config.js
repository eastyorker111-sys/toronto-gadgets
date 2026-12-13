/** @type {import('next').NextConfig} */
// Static export for Cloudflare Workers (free plan). Security headers live in
// public/_headers; the supplier API is served by worker/index.ts.
const nextConfig = {
  output: "export",
  images: { loader: "custom", loaderFile: "./image-loader.js" },
};

module.exports = nextConfig;
