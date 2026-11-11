import { useEffect } from "react";
import { Helmet } from "react-helmet";
import { SiLeetcode } from "react-icons/si";
import { leetcode25 } from "@/config/leetcode25Data";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const pageUrl = "https://abhishekkumaryadav.in/leetcode-25";
const pageTitle = "LeetCode 25 – Interview Problem Patterns";
const pageDescription =
  "25 LeetCode problems grouped by interview patterns: arrays, two pointers, sliding window, binary search, linked lists, trees, backtracking, dynamic programming, and graphs.";
const pageKeywords =
  "leetcode 25, leetcode interview problems, coding interview patterns, two pointers, sliding window, binary search, dynamic programming, graphs";

const problems = leetcode25.flatMap((group) => group.problems);

const itemListJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "LeetCode 25",
  description: pageDescription,
  url: pageUrl,
  numberOfItems: problems.length,
  itemListElement: problems.map((problem, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: problem.name,
    url: problem.url,
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "https://abhishekkumaryadav.in/",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Resources",
      item: "https://abhishekkumaryadav.in/resources",
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "LeetCode 25",
      item: pageUrl,
    },
  ],
};

let problemNumber = 0;

const rows = leetcode25.flatMap((group) => [
  { kind: "pattern" as const, pattern: group.pattern },
  ...group.problems.map((problem) => {
    problemNumber += 1;
    return {
      kind: "problem" as const,
      number: problemNumber,
      name: problem.name,
      url: problem.url,
    };
  }),
]);

function replaceHeadTag(selector: string, attribute: string, value: string) {
  const element = document.head.querySelector(selector);
  if (!element) return () => {};
  const previous = element.getAttribute(attribute);
  element.setAttribute(attribute, value);
  return () => {
    if (previous == null) element.removeAttribute(attribute);
    else element.setAttribute(attribute, previous);
  };
}

export default function Leetcode25() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = pageTitle;
    const restore = [
      replaceHeadTag('meta[name="description"]', "content", pageDescription),
      replaceHeadTag('meta[name="keywords"]', "content", pageKeywords),
      replaceHeadTag('meta[name="robots"]', "content", "index, follow"),
      replaceHeadTag('link[rel="canonical"]', "href", pageUrl),
      replaceHeadTag('meta[property="og:title"]', "content", pageTitle),
      replaceHeadTag(
        'meta[property="og:description"]',
        "content",
        pageDescription,
      ),
      replaceHeadTag('meta[property="og:url"]', "content", pageUrl),
      replaceHeadTag('meta[name="twitter:title"]', "content", pageTitle),
      replaceHeadTag(
        'meta[name="twitter:description"]',
        "content",
        pageDescription,
      ),
    ];

    return () => {
      document.title = previousTitle;
      restore.forEach((undo) => undo());
    };
  }, []);

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta
          name="keywords"
          content={pageKeywords}
        />
        <meta name="author" content="Abhishek Kumar Yadav" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="en_IN" />
        <meta property="og:site_name" content="Abhishek Kumar Yadav (AKY)" />
        <meta
          property="og:image"
          content="https://abhishekkumaryadav.in/assets/abhishekkumaryadav.png"
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta
          name="twitter:image"
          content="https://abhishekkumaryadav.in/assets/abhishekkumaryadav.png"
        />
        <meta name="twitter:site" content="@akyabhishek" />
        <script type="application/ld+json">
          {JSON.stringify(itemListJsonLd)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbJsonLd)}
        </script>
      </Helmet>

      <main className="mt-14 min-h-screen px-4 py-10 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight">Leetcode 25</h1>
        <p className="mt-2 mb-8 max-w-2xl text-sm text-muted-foreground">
          Twenty-five LeetCode problems grouped by the patterns that come up in
          coding interviews.
        </p>

        <div className="rounded-xl border">
          <Table>
            <caption className="sr-only">
              25 LeetCode problems grouped by interview pattern, with a practice
              link for each problem.
            </caption>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14">#</TableHead>
                <TableHead>Problem</TableHead>
                <TableHead className="w-20">Link</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                if (row.kind === "pattern") {
                  return (
                    <TableRow
                      key={row.pattern}
                      className="bg-muted/50 hover:bg-muted/50"
                    >
                      <TableCell colSpan={3} className="py-2">
                        <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          {row.pattern}
                        </h2>
                      </TableCell>
                    </TableRow>
                  );
                }

                return (
                  <TableRow key={row.url}>
                    <TableCell className="text-muted-foreground">
                      {row.number}
                    </TableCell>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>
                      <a
                        href={row.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex text-foreground/70 hover:text-foreground"
                      >
                        <SiLeetcode size={16} aria-hidden />
                        <span className="sr-only">{row.name} on LeetCode</span>
                      </a>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        <p className="mt-6 text-sm">
          <a
            href="https://leetcode.com/problem-list/0duubpvj/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"
          >
            <SiLeetcode size={14} aria-hidden />
            Practice this list on LeetCode
          </a>
        </p>
      </main>
    </>
  );
}
