"use client";

import React, { useEffect, useRef, useState } from "react";

export default function VideoBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isSeeking, setIsSeeking] = useState(false);
  const targetTimeRef = useRef<number | null>(null);
  const prevXRef = useRef<number | null>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const video = videoRef.current;
      if (!video || !video.duration) return;

      const currentX = e.clientX;
      if (prevXRef.current === null) {
        prevXRef.current = currentX;
        return;
      }

      const delta = currentX - prevXRef.current;
      prevXRef.current = currentX;

      const SENSITIVITY = 0.8;
      const offset = (delta / window.innerWidth) * SENSITIVITY * video.duration;

      let newTarget = (targetTimeRef.current !== null ? targetTimeRef.current : video.currentTime) + offset;
      newTarget = Math.max(0, Math.min(newTarget, video.duration));
      targetTimeRef.current = newTarget;

      if (!isSeeking) {
        seekToTarget();
      }
    };

    const seekToTarget = () => {
      const video = videoRef.current;
      if (!video || targetTimeRef.current === null) return;

      setIsSeeking(true);
      video.currentTime = targetTimeRef.current;
    };

    const handleSeeked = () => {
      const video = videoRef.current;
      if (!video || targetTimeRef.current === null) return;

      // If we are close enough to target, stop seeking
      if (Math.abs(video.currentTime - targetTimeRef.current) < 0.05) {
        setIsSeeking(false);
      } else {
        seekToTarget();
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    const videoNode = videoRef.current;
    if (videoNode) {
      videoNode.addEventListener("seeked", handleSeeked);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (videoNode) {
        videoNode.removeEventListener("seeked", handleSeeked);
      }
    };
  }, [isSeeking]);

  return (
    <video
      ref={videoRef}
      src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260530_042513_df96a13b-6155-4f6e-8b93-c9dee66fba08.mp4"
      muted
      playsInline
      preload="auto"
      className="fixed inset-0 z-0 object-cover w-full h-full pointer-events-none"
      style={{ objectPosition: "70% center" }}
    />
  );
}
