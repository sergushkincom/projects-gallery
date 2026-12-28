"use client";

import { useEffect, useRef, useState } from "react";

export function ProjectPreview({
  src,
  active,
}: {
  src: string;
  active: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!active) {
      video.pause();
      return;
    }

    if (video.getAttribute("src") !== src) {
      video.src = src;
    }

    const show = () => setReady(true);
    video.addEventListener("playing", show);
    const play = video.play();
    if (play) play.catch(() => undefined);

    return () => {
      video.removeEventListener("playing", show);
    };
  }, [active, src]);

  return (
    <video
      ref={videoRef}
      className="project-card-preview"
      data-visible={active && ready ? "" : undefined}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
    />
  );
}
