import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

interface FloatingImageProps {
  mainImage: string;
  plate?: boolean;
  children?: React.ReactNode;
}

function useSolidCutout(src: string, active: boolean, tone: string): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!active) {
      setUrl(null);
      return;
    }
    let cancelled = false;
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d");
      if (!context) return;
      context.drawImage(image, 0, 0);
      context.globalCompositeOperation = "source-in";
      const hero = document.querySelector("[data-hero]");
      context.fillStyle = hero
        ? getComputedStyle(hero).backgroundColor
        : "#0a0a0a";
      context.fillRect(0, 0, canvas.width, canvas.height);
      if (!cancelled) setUrl(canvas.toDataURL());
    };
    image.src = src;
    return () => {
      cancelled = true;
    };
  }, [active, src, tone]);

  return url;
}

const FloatingImage: React.FC<FloatingImageProps> = ({
  mainImage,
  plate = false,
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [tone, setTone] = useState(() => document.documentElement.className);
  const solidCutout = useSolidCutout(mainImage, plate, tone);

  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setTone(root.className));
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative shrink-0 max-md:h-[100vmax] max-md:w-[100vmax] md:max-lg:h-[100vmin] md:max-lg:w-[100vmin] lg:h-[95vh] lg:w-[95vh]">
      <motion.div
        className="relative h-full w-full"
        initial={
          prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 0, x: 80, scale: 0.95, filter: "blur(12px)" }
        }
        whileInView={{ opacity: 1, x: 0, scale: 1, filter: "blur(0px)" }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.3 }}
      >
        {solidCutout && (
          <img
            aria-hidden
            alt=""
            src={solidCutout}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom"
          />
        )}
        <img
          src={mainImage}
          alt="Abhishek Kumar Yadav - Software Developer"
          loading="eager"
          className={`relative h-full w-full max-w-none object-contain object-bottom transition-opacity duration-700 ${
            plate ? "opacity-80 dark:opacity-40" : "opacity-100"
          }`}
        />
      </motion.div>
      {children}
    </div>
  );
};

export default FloatingImage;
