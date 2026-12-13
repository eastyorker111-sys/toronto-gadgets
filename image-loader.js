// Serves WebP variants generated at build time by scripts/optimize-images.mjs.
export default function imageLoader({ src, width }) {
  if (!src.startsWith("/") || /\.(svg|webp)$/i.test(src)) return src;
  return `/_img${src.replace(/\.[a-z]+$/i, "")}-${width}.webp`;
}
