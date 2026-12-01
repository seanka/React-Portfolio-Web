import { Contact } from "@/sections/Contact/Contact";
import { Experience } from "@/sections/Experience/Experience";
import { FeaturedWork } from "@/sections/FeaturedWork/FeaturedWork";
import { Header } from "@/sections/Header/Header";
import { Intro } from "@/sections/Intro/Intro";
import { Projects } from "@/sections/Projects/Projects";
import { SkillsEducation } from "@/sections/SkillsEducation/SkillsEducation";

import { usePageTitle } from "./usePageTitle";

/** One column in page order (DESIGN.md section 3). Each section loads, fails and retries on its own. */
export function App() {
  usePageTitle();
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-20 focus:rounded-control focus:bg-surface focus:px-4 focus:py-3 focus:font-medium focus:text-fg"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex flex-col gap-14 pb-24 wide:gap-24">
        <Intro />
        <FeaturedWork />
        <Projects />
        <Experience />
        <SkillsEducation />
        <Contact />
      </main>
    </>
  );
}
