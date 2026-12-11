import { useEffect, useState } from "react";

export type Page = "home" | "about" | "stats" | "journey";

// The address decides the page. Menu links without a page yet (contact) are not listed here.
const PAGES: Record<string, Page> = { "": "home", "#top": "home", "#about": "about", "#stats": "stats", "#journey": "journey" };

/** The page named by the address (#about), kept in sync with links and the browser's back button. */
export function usePage(): Page {
  const [page, setPage] = useState<Page>(() => PAGES[window.location.hash] ?? "home");

  useEffect(() => {
    // An address without a page leaves the visitor where they are
    const update = () => setPage((current) => PAGES[window.location.hash] ?? current);

    window.addEventListener("hashchange", update);

    return () => window.removeEventListener("hashchange", update);
  }, []);

  return page;
}
