import Link from "next/link";
import type { GuideVideo } from "../blog/all-guides";
import "./videos.css";

/** The short phone video for a guide. The steps are also on the page as text, so nobody needs sound or sight of it. */
export default function GuideVideoPlayer({ slug, video, link, big }: { slug: string; video: GuideVideo; link?: boolean; big?: boolean }) {
  return (
    <figure className={big ? "vd vd-big" : "vd"}>
      <video controls playsInline muted preload={big ? "metadata" : "none"} poster={`/videos/${slug}.jpg`} width={1080} height={1920} aria-label={video.title}>
        <source src={`/videos/${slug}.mp4`} type="video/mp4" />
      </video>
      {link && <figcaption><strong>Short on time?</strong> Watch the 20-second version. <Link href={`/videos/${slug}`}>Open the video page</Link></figcaption>}
    </figure>
  );
}
