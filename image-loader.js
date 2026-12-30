// Serves WebP variants generated at build time by scripts/optimize-images.mjs.
export default function imageLoader({ src, width }) {
  if (!src.startsWith("/") || /\.svg$/i.test(src)) return src;
  // Floating product cut-outs get resized copies too (they were full size everywhere).
  if (/\.webp$/i.test(src) && !/^\/(tg-float|tg-cut|tg-gallery)\//.test(src)) return src;
  if (/^\/(tg-float|tg-cut|tg-gallery)\//.test(src)) width = Math.min(width, 1080);
  return `/_img${src.replace(/\.[a-z]+$/i, "")}-${width}.webp`;
}
