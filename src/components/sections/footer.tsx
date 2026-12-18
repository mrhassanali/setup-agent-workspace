import { Logo } from "@/components/common/logo";
import { siteConfig } from "@/config/site";
import { footer } from "@/content/landing";

// Stub from T4 (page shell). T15 builds the link columns, contact email and emergency note.
export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-muted text-foreground border-t">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Logo />
        <p className="text-muted-foreground mt-4 max-w-md text-sm">{footer.description}</p>
        <p className="text-muted-foreground mt-6 text-sm">
          &copy; {year} {siteConfig.name}. {footer.rightsReserved}
        </p>
      </div>
    </footer>
  );
}
