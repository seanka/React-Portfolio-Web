import { Header } from "@/sections/Header/Header";

import { PrimitivesPreview } from "./PrimitivesPreview";

export function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-10 focus:rounded-control focus:bg-surface focus:px-4 focus:py-3 focus:font-medium focus:text-fg"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex flex-col gap-14 pb-24 wide:gap-24">
        {/* Phase 3 only. Phase 4 replaces it with the sections in page order. */}
        <PrimitivesPreview />
      </main>
    </>
  );
}
