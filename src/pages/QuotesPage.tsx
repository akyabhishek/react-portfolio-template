import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const quotes = [
  {
    text: "Aut vincere, aut mori.",
    language: "la",
    meaning: "Either to conquer or to die.",
  },
  {
    text: "Dum spiro, vinco.",
    language: "la",
    meaning: "While I breathe, I conquer.",
  },
];

const typographyStyles = [
  {
    id: "classic",
    quote: "text-3xl font-semibold leading-tight tracking-tight sm:text-5xl md:text-6xl",
    meaning: "text-base sm:text-lg",
  },
  {
    id: "monumental",
    quote: "text-4xl font-bold leading-none tracking-tight sm:text-6xl md:text-7xl",
    meaning: "text-sm tracking-wide sm:text-base",
  },
  {
    id: "spacious",
    quote: "text-2xl font-semibold uppercase leading-relaxed tracking-[0.14em] sm:text-4xl md:text-5xl",
    meaning: "text-sm tracking-wide sm:text-base",
  },
  {
    id: "bold",
    quote: "text-3xl font-extrabold leading-tight tracking-normal sm:text-5xl md:text-6xl",
    meaning: "text-base sm:text-lg",
  },
  {
    id: "refined",
    quote: "text-3xl font-semibold leading-snug tracking-[0.05em] sm:text-5xl md:text-6xl",
    meaning: "text-lg sm:text-xl",
  },
];

function getRandomStyleIndex(excludeIndex?: number) {
  const availableStyles = typographyStyles
    .map((_, index) => index)
    .filter((index) => index !== excludeIndex);

  return availableStyles[Math.floor(Math.random() * availableStyles.length)];
}

export default function QuotesPage() {
  const [activeSlide, setActiveSlide] = useState(() => ({
    quoteIndex: 0,
    styleIndex: getRandomStyleIndex(),
  }));
  const prefersReducedMotion = useReducedMotion();
  const activeQuote = quotes[activeSlide.quoteIndex];
  const activeTypography = typographyStyles[activeSlide.styleIndex];

  useEffect(() => {
    if (quotes.length < 2) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveSlide(({ quoteIndex, styleIndex }) => ({
        quoteIndex: (quoteIndex + 1) % quotes.length,
        styleIndex: getRandomStyleIndex(styleIndex),
      }));
    }, 3000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <main
      className="flex min-h-screen w-full items-center justify-center bg-background px-6 py-24 text-foreground transition-colors duration-700"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.figure
          key={`${activeQuote.text}-${activeTypography.id}`}
          className="w-full max-w-4xl text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.4 }}
          aria-live="polite"
          aria-atomic="true"
        >
          <blockquote
            lang={activeQuote.language}
            className={`font-display text-foreground ${activeTypography.quote}`}
          >
            <span aria-hidden="true" className="mr-1 text-primary">
              “
            </span>
            {activeQuote.text}
            <span aria-hidden="true" className="ml-1 text-primary">
              ”
            </span>
          </blockquote>
          {activeQuote.meaning && (
            <figcaption
              className={`mt-6 text-muted-foreground ${activeTypography.meaning}`}
            >
              Meaning: {activeQuote.meaning}
            </figcaption>
          )}
        </motion.figure>
      </AnimatePresence>
    </main>
  );
}
