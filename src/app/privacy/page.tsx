import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/common/logo";
import { MAIN_CONTENT_ID } from "@/components/common/skip-link";
import { Footer } from "@/components/sections/footer";
import { siteConfig } from "@/config/site";
import { privacy } from "@/content/landing";

// The page text is placeholder content from `privacy` in landing.ts
// (marked `// TODO: replace` there).
export const metadata: Metadata = {
  title: privacy.title,
  description: privacy.metaDescription,
};

const backLinkClass =
  "text-primary focus-visible:ring-ring inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none";

/** `/privacy`: placeholder privacy notice with a simple header link back home. */
export default function PrivacyPage() {
  return (
    <>
      <header className="bg-background border-b">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href={privacy.backLink.href}
            className="focus-visible:ring-ring inline-block rounded-sm focus-visible:ring-2 focus-visible:outline-none"
          >
            <Logo priority />
          </Link>
          <Link href={privacy.backLink.href} className={backLinkClass}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            {privacy.backLink.label}
          </Link>
        </div>
      </header>

      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="focus:outline-none">
        <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <h1 className="text-foreground text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            {privacy.title}
          </h1>
          <p className="text-muted-foreground mt-3 text-sm">{privacy.lastUpdated}</p>
          <p className="text-foreground mt-6 text-base text-pretty">{privacy.intro}</p>

          {privacy.sections.map((section) => (
            <section key={section.heading} className="mt-10">
              <h2 className="text-foreground text-xl font-semibold">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-muted-foreground mt-3 text-base text-pretty">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}

          <p className="text-muted-foreground mt-6 text-base">
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="text-primary focus-visible:ring-ring rounded-sm font-medium break-all underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none"
            >
              {siteConfig.contactEmail}
            </a>
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
