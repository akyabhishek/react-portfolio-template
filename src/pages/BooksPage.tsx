import { useSearchParams } from "react-router-dom";
import { LibraryBig, List } from "lucide-react";
import BooksSection from "@/components/more-about-me/BooksSection";
import BookshelfSection from "@/components/more-about-me/BookshelfSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TracingBeam } from "@/components/ui/tracing-beam";

export default function BooksPage(): JSX.Element {
  // The tab lives in the URL, so a link can open the shelf directly.
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get("view") === "shelf" ? "shelf" : "list";

  return (
    <Tabs
      value={view}
      onValueChange={(next) =>
        setSearchParams(next === "shelf" ? { view: "shelf" } : {}, {
          replace: true,
        })
      }
      className="min-h-screen p-4 pt-24"
    >
      <div className="flex justify-center">
        <TabsList aria-label="Books view">
          <TabsTrigger value="list" className="gap-2">
            <List className="h-4 w-4" />
            List
          </TabsTrigger>
          <TabsTrigger value="shelf" className="gap-2">
            <LibraryBig className="h-4 w-4" />
            Bookshelf
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="list">
        <TracingBeam>
          <div className="container w-full my-2">
            <BooksSection />
          </div>
        </TracingBeam>
      </TabsContent>
      <TabsContent value="shelf" className="mt-8">
        <BookshelfSection />
      </TabsContent>
    </Tabs>
  );
}
