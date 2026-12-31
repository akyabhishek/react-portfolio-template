import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Volume2, VolumeX } from "lucide-react";
import { Bookshelf, type BookshelfBook } from "@/components/ui/bookshelf";
import { Button } from "@/components/ui/button";
import { books, type Book } from "@/data/booksData";
import { coverColor } from "@/lib/cover-color";

// Spine cloth, hand-picked from each cover. Books not listed take the main
// color of their cover image, so adding one to booksData is enough.
// FALLBACK_COLORS show while that loads, or if the image can't be read.
const SPINE_COLORS: Record<string, string> = {
  "How to Win Friends and Influence People": "#e9e6df",
  "Gunahon Ka Devta": "#a4574c",
  "Jail Diary of Bhagat Singh": "#2b1f15",
  "The Metamorphosis": "#dcd8d4",
  "The Subtle Art of Not Giving a F*ck": "#f95004",
  "Why I Am an Atheist": "#b6292f",
  Kasap: "#abbdc9",
  "Andha Ullu": "#6e332f",
  "How to Talk to Anyone: 92 Little Tricks for Big Success in Relationships":
    "#f59211",
  "Aughad / औघड़": "#212827",
  Prema: "#e8b08c",
  "Aapka Bunti": "#479fb0",
  "Ret Ki Machhali | रेत की मछली": "#4d5777",
  "Deewar Mein Ek Khidki Rahti Thi": "#194953",
  "October Junction": "#fec90a",
  "The Psychology of Money": "#6f9a86",
  "Jaun Elia: Ek Ajab Ghazab Shayar": "#1a1814",
  Godan: "#8f5a34",
};
const FALLBACK_COLORS = ["#3f5b4b", "#7a3b3b", "#34486b", "#8a6a3a"];

/** Spine width in px: set by hand, else from the page count, else varied. */
function spineThickness({ title, pages, thickness }: Book): number {
  if (thickness) return thickness;
  if (pages) return Math.round(Math.min(68, Math.max(24, 16 + pages * 0.1)));
  // Page count unknown: a medium width, uneven but stable per title.
  return 38 + ((title.length * 7) % 15);
}

/** Cover colors by title, for books without a hand-picked one. */
function useCoverColors(items: Book[]) {
  const [colors, setColors] = useState<Record<string, string>>({});
  useEffect(() => {
    let active = true;
    items.forEach(({ title, coverUrl }) => {
      if (SPINE_COLORS[title]) return;
      coverColor(coverUrl).then((color) => {
        if (active && color) setColors((all) => ({ ...all, [title]: color }));
      });
    });
    return () => {
      active = false;
    };
  }, [items]);
  return colors;
}

function toShelfBook(
  book: Book,
  index: number,
  coverColors: Record<string, string>,
): BookshelfBook {
  return {
    id: book.title,
    title: book.title,
    author: book.author,
    color:
      SPINE_COLORS[book.title] ??
      coverColors[book.title] ??
      FALLBACK_COLORS[index % FALLBACK_COLORS.length],
    coverImage: book.coverUrl,
    thickness: spineThickness(book),
  };
}

const readBooks = [...books.readBooks].reverse();
const { wantToReadBooks } = books;

function daysBetween(start: string, finish?: string): number {
  const end = finish ? new Date(finish) : new Date();
  return Math.round((end.getTime() - new Date(start).getTime()) / 86_400_000);
}

function BookDetails({ book }: { book: Book }) {
  const reduce = useReducedMotion();
  const query = encodeURIComponent(`${book.title} ${book.author}`);

  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <h3 className="text-xl font-bold leading-tight">{book.title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {book.author}
        {book.recommendation && (
          <span className="font-semibold text-foreground">
            {" "}
            · {book.recommendation}
          </span>
        )}
      </p>
      {book.note && <p className="mt-4 text-sm leading-6">{book.note}</p>}
      <p className="mt-4 text-xs text-muted-foreground">
        {book.genres.join(", ")}
        {book.pages && ` · ${book.pages} pages`}
      </p>
      {book.startDate && (
        <p className="mt-1 text-xs text-muted-foreground">
          {book.startDate} to {book.finishDate ?? "now"} (
          {daysBetween(book.startDate, book.finishDate)} days)
        </p>
      )}
      <div className="mt-4 flex justify-center gap-2">
        <Button variant="outline" size="sm" asChild>
          <a
            href={`https://www.amazon.in/s?k=${query}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Find ${book.title} on Amazon`}
          >
            Amazon
          </a>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <a
            href={`https://www.flipkart.com/search?q=${query}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Find ${book.title} on Flipkart`}
          >
            Flipkart
          </a>
        </Button>
      </div>
    </motion.div>
  );
}

function Shelf({
  title,
  items,
  sound,
  defaultOpen = null,
}: {
  title: string;
  items: Book[];
  sound: boolean;
  defaultOpen?: string | null;
}) {
  const [openId, setOpenId] = useState<string | null>(defaultOpen);
  const openBook = items.find((book) => book.title === openId);
  const coverColors = useCoverColors(items);

  return (
    <section>
      <div className="flex items-baseline justify-between">
        <h2 className="text-xl font-bold md:text-2xl">{title}</h2>
        <span className="text-xs tabular-nums text-muted-foreground">
          {items.length} books
        </span>
      </div>
      <Bookshelf
        label={title}
        books={items.map((book, i) => toShelfBook(book, i, coverColors))}
        value={openId}
        onValueChange={setOpenId}
        sound={sound}
        className="mt-4"
      />
      {/* Reserved height, so opening a book doesn't push the page around. */}
      <div
        aria-live="polite"
        className="mx-auto mt-4 min-h-[13rem] max-w-xl text-center"
      >
        {openBook ? (
          <BookDetails key={openBook.title} book={openBook} />
        ) : (
          <p className="text-sm text-muted-foreground">
            Pick a book to see its cover and details.
          </p>
        )}
      </div>
    </section>
  );
}

export default function BookshelfSection(): JSX.Element {
  const [sound, setSound] = useState(false);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="mb-8 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Pull a book off the shelf to see its cover and details.
        </p>
        <Button
          variant="outline"
          size="icon"
          className="shrink-0"
          aria-label="Shelf sounds"
          aria-pressed={sound}
          title={sound ? "Turn sounds off" : "Turn sounds on"}
          onClick={() => setSound((on) => !on)}
        >
          {sound ? <Volume2 /> : <VolumeX />}
        </Button>
      </div>

      <div className="flex flex-col gap-12">
        <Shelf
          title="Books I've Read"
          items={readBooks}
          sound={sound}
          defaultOpen={readBooks[0]?.title}
        />
        <Shelf title="Want to Read" items={wantToReadBooks} sound={sound} />
      </div>
    </div>
  );
}
