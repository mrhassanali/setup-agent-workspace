/**
 * Landing page content for Smart Healthcare.
 *
 * All copy, stats, lists, FAQ entries and placeholder testimonials live here as
 * plain typed data so components only render it. Platform-level marketing copy
 * only: no county names, no tenant data. Site name and contact email live in
 * `src/config/site.ts`, not here.
 *
 * Icons are referenced by lucide-react component name (see `IconName`) and
 * mapped to components in `src/components/common/icon.tsx`.
 */

/** Allowed lucide-react icon names used by landing content. */
export const iconNames = [
  "Accessibility",
  "Brain",
  "Building2",
  "CircleCheck",
  "Clock",
  "HeartHandshake",
  "Hospital",
  "LayoutGrid",
  "ListChecks",
  "MapPin",
  "Microscope",
  "Newspaper",
  "Phone",
  "Search",
  "Siren",
  "SlidersHorizontal",
  "Stethoscope",
] as const;

export type IconName = (typeof iconNames)[number];

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type CtaLink = {
  label: string;
  href: string;
};

export type HeroContent = {
  headline: string;
  subheadline: string;
  primaryCta: CtaLink;
  secondaryCta: CtaLink;
  trustLine: string;
};

export type Stat = {
  /** Final numeric value (used for count-up). */
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  /** True while the figure is invented and must not be presented as real. */
  placeholder: boolean;
};

export type StatsContent = {
  heading: string;
  items: Stat[];
};

export type Feature = {
  icon: IconName;
  title: string;
  description: string;
};

export type FeaturesContent = {
  heading: string;
  intro: string;
  items: Feature[];
};

export type HowItWorksStep = {
  icon: IconName;
  title: string;
  description: string;
};

export type HowItWorksContent = {
  heading: string;
  intro: string;
  steps: HowItWorksStep[];
};

export type CareCategory = {
  icon: IconName;
  name: string;
  description: string;
};

export type CareCategoriesContent = {
  heading: string;
  intro: string;
  items: CareCategory[];
};

export type ForCountiesContent = {
  heading: string;
  body: string;
  benefitIcon: IconName;
  benefits: string[];
  cta: CtaLink;
};

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  /** True while the quote is invented and must be visibly marked as such. */
  placeholder: boolean;
};

export type TestimonialsContent = {
  heading: string;
  intro: string;
  items: Testimonial[];
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type FaqContent = {
  heading: string;
  intro: string;
  items: FaqItem[];
};

export type DemoRequestFieldName = "fullName" | "workEmail" | "organization" | "role" | "message";

export type DemoRequestContent = {
  heading: string;
  text: string;
  fields: Record<DemoRequestFieldName, { label: string; placeholder?: string }>;
  optionalLabel: string;
  roleOptions: { value: string; label: string }[];
  submitLabel: string;
  submittingLabel: string;
  errors: {
    fullNameRequired: string;
    workEmailRequired: string;
    workEmailInvalid: string;
    organizationRequired: string;
    roleRequired: string;
    messageTooLong: string;
  };
  messageMaxLength: number;
  success: {
    title: string;
    description: string;
  };
};

/**
 * A footer link either points at an href, or renders the contact email from
 * `siteConfig` as a `mailto:` link (`contactEmail: true`).
 */
export type FooterLink =
  | { label: string; href: string; contactEmail?: never }
  | { label: string; contactEmail: true; href?: never };

export type FooterColumn = {
  title: string;
  links: FooterLink[];
};

export type FooterContent = {
  description: string;
  columns: FooterColumn[];
  emergencyNote: string;
  rightsReserved: string;
};

export type PrivacySection = {
  heading: string;
  paragraphs: string[];
};

export type PrivacyContent = {
  title: string;
  metaDescription: string;
  lastUpdated: string;
  intro: string;
  sections: PrivacySection[];
  backLink: CtaLink;
};

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

export const hero: HeroContent = {
  headline: "Find the right care, right when you need it.",
  subheadline:
    "Smart Healthcare gives counties and health organizations a ready-to-launch provider directory, so residents can find hospitals, clinics and community support in a few taps.",
  primaryCta: { label: "Request a Demo", href: "#request-demo" },
  secondaryCta: { label: "See How It Works", href: "#how-it-works" },
  trustLine: "Built for counties and healthcare organizations",
};

// TODO: replace with real figures
export const stats: StatsContent = {
  heading: "Smart Healthcare at a glance",
  items: [
    { value: 7, label: "Care categories", placeholder: true },
    { value: 10, suffix: "+", label: "Counties supported", placeholder: true },
    {
      value: 2500,
      suffix: "+",
      label: "Providers listed",
      placeholder: true,
    },
    {
      value: 2,
      prefix: "<",
      suffix: " min",
      label: "Average time to find care",
      placeholder: true,
    },
  ],
};

export const features: FeaturesContent = {
  heading: "Everything residents need to reach care",
  intro:
    "One clear, trustworthy place to look up local care, designed for people who need answers quickly.",
  items: [
    {
      icon: "Search",
      title: "Smart provider directory",
      description:
        "Search hospitals, urgent care, primary care and specialists from a single, easy search box.",
    },
    {
      icon: "Clock",
      title: "Live status and wait times",
      description:
        "See at a glance whether a location is open now and how long the typical wait is.",
    },
    {
      icon: "Brain",
      title: "Behavioral health and senior services",
      description:
        "Dedicated categories bring mental health, substance use and aging resources to the surface instead of burying them.",
    },
    {
      icon: "Phone",
      title: "One-tap call and directions",
      description: "Call a provider or open turn-by-turn directions straight from the listing.",
    },
    {
      icon: "Accessibility",
      title: "Accessible and mobile-friendly",
      description:
        "Built to meet WCAG 2.2 AA and to work smoothly on any phone, tablet or desktop.",
    },
    {
      icon: "Building2",
      title: "Multi-county ready",
      description:
        "Each county runs its own directory with its own branding, data and domain on a shared platform.",
    },
  ],
};

export const howItWorks: HowItWorksContent = {
  heading: "How it works",
  intro: "From question to the right door in four simple steps.",
  steps: [
    {
      icon: "LayoutGrid",
      title: "Choose a care category",
      description: "Start with the kind of help you need, from urgent care to senior services.",
    },
    {
      icon: "SlidersHorizontal",
      title: "Search and filter nearby providers",
      description:
        "Narrow the list by distance, opening hours and the services that matter to you.",
    },
    {
      icon: "ListChecks",
      title: "Compare hours, waits and services",
      description: "Review the key details side by side before you decide where to go.",
    },
    {
      icon: "MapPin",
      title: "Call or get directions in one tap",
      description: "Reach the provider by phone or head there with directions on your device.",
    },
  ],
};

export const careCategories: CareCategoriesContent = {
  heading: "Care categories",
  intro: "Organized the way residents think about care.",
  items: [
    {
      icon: "Hospital",
      name: "Hospital",
      description: "Full-service hospitals and emergency departments.",
    },
    {
      icon: "Siren",
      name: "Urgent Care",
      description: "Walk-in care for illnesses and injuries that can't wait.",
    },
    {
      icon: "Stethoscope",
      name: "Primary Care",
      description: "Family doctors, check-ups and everyday health needs.",
    },
    {
      icon: "Microscope",
      name: "Specialists",
      description: "Focused care from cardiology to dermatology and beyond.",
    },
    {
      icon: "Brain",
      name: "Behavioral Health & Substance Use",
      description: "Counseling, crisis support and recovery services.",
    },
    {
      icon: "HeartHandshake",
      name: "Aging & Senior Services",
      description: "Support for older adults and the people who care for them.",
    },
    {
      icon: "Newspaper",
      name: "Health & Community News",
      description: "Local health updates, events and public notices.",
    },
  ],
};

export const forCounties: ForCountiesContent = {
  heading: "Built for counties and organizations",
  body: "Give residents a modern front door to local care without building it from scratch. Smart Healthcare handles the platform so your team can focus on keeping information accurate and helpful.",
  benefitIcon: "CircleCheck",
  benefits: [
    "Launch quickly with a proven, ready-made directory",
    "Use your own branding and your own domain",
    "Import existing provider data instead of retyping it",
    "Keep listings current from a simple admin portal",
    "Keep each county's data securely isolated",
    "Understand resident needs with built-in analytics and reporting",
  ],
  cta: { label: "Talk to Our Team", href: "#request-demo" },
};

// TODO: replace with real, approved testimonials
export const testimonials: TestimonialsContent = {
  heading: "What partners say",
  intro: "Example feedback layout. Real partner quotes will appear here once approved.",
  items: [
    {
      quote: "Quote from a pilot county partner — placeholder.",
      name: "Placeholder name",
      role: "County health department — placeholder",
      placeholder: true,
    },
    {
      quote: "Quote from a healthcare organization partner — placeholder.",
      name: "Placeholder name",
      role: "Hospital or health system — placeholder",
      placeholder: true,
    },
    {
      quote: "Quote from a community organization partner — placeholder.",
      name: "Placeholder name",
      role: "Community organization — placeholder",
      placeholder: true,
    },
  ],
};

export const faq: FaqContent = {
  heading: "Frequently asked questions",
  intro: "Quick answers for residents, counties and partner organizations.",
  items: [
    {
      question: "What is Smart Healthcare?",
      answer:
        "Smart Healthcare is a platform that lets counties and healthcare organizations publish their own online directory of local care, so residents can find the right provider quickly.",
    },
    {
      question: "Who is it for?",
      answer:
        "It is designed for county health departments, county administrations and the healthcare and community organizations that serve them. Residents use the directory for free.",
    },
    {
      question: "How long does it take to launch for a new county?",
      answer:
        // TODO: replace with a confirmed launch timeline
        "Most of the work is gathering provider data and branding. Because the platform is ready-made, launch is typically measured in weeks rather than months. We confirm a timeline during your demo.",
    },
    {
      question: "Can we use our own branding and domain?",
      answer:
        "Yes. Each county gets its own logo, colors and domain, so the directory feels like part of your existing services.",
    },
    {
      question: "Is resident data secure?",
      answer:
        "Yes. Each county's data is kept separate from every other county, access to the admin portal is restricted to authorized staff, and data is protected in transit and at rest.",
    },
    {
      question: "Does it replace emergency services?",
      answer:
        "No. Smart Healthcare helps people find everyday care. In an emergency, call 911. For a mental health crisis, call or text 988.",
    },
  ],
};

export const demoRequest: DemoRequestContent = {
  heading: "See Smart Healthcare in action",
  text: "Tell us a little about your organization and we will set up a short walkthrough tailored to your community.",
  fields: {
    fullName: { label: "Full name", placeholder: "Your name" },
    workEmail: { label: "Work email", placeholder: "you@organization.org" },
    organization: { label: "Organization", placeholder: "Organization name" },
    role: { label: "Role", placeholder: "Select your role" },
    message: {
      label: "Message",
      placeholder: "What would you like to see in the demo?",
    },
  },
  optionalLabel: "(optional)",
  roleOptions: [
    { value: "county-health-department", label: "County health department" },
    { value: "county-it-administration", label: "County IT / administration" },
    { value: "hospital-health-system", label: "Hospital or health system" },
    { value: "community-organization", label: "Community organization" },
    { value: "other", label: "Other" },
  ],
  submitLabel: "Request a Demo",
  submittingLabel: "Sending…",
  errors: {
    fullNameRequired: "Please enter your full name.",
    workEmailRequired: "Please enter your work email.",
    workEmailInvalid: "Please enter a valid email address.",
    organizationRequired: "Please enter your organization.",
    roleRequired: "Please select your role.",
    messageTooLong: "Please keep your message under 1000 characters.",
  },
  messageMaxLength: 1000,
  success: {
    title: "Thanks! Your request has been received.",
    description: "Our team will be in touch soon to schedule your demo.",
  },
};

export const footer: FooterContent = {
  description:
    "A ready-to-launch healthcare provider directory for counties and the organizations that serve them.",
  columns: [
    {
      title: "Product",
      links: [
        { label: "Features", href: "#features" },
        { label: "How It Works", href: "#how-it-works" },
        { label: "FAQ", href: "#faq" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "#for-counties" },
        { label: "Contact", contactEmail: true },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy", href: "/privacy" },
        // TODO: replace with a real Terms page (placeholder route)
        { label: "Terms", href: "/terms" },
      ],
    },
  ],
  emergencyNote: "In an emergency, call 911. For a mental health crisis, call or text 988.",
  rightsReserved: "All rights reserved.",
};

// TODO: replace with the approved privacy policy text
export const privacy: PrivacyContent = {
  title: "Privacy Policy",
  metaDescription: "How Smart Healthcare handles information on this website.",
  // TODO: replace with the real effective date
  lastUpdated: "Placeholder — date to be confirmed",
  intro:
    "This is a placeholder privacy notice for the Smart Healthcare marketing website. The final policy will be published before launch.",
  sections: [
    {
      heading: "Information we collect",
      paragraphs: [
        "If you request a demo, we ask for your name, work email, organization, role and an optional message. At this stage the demo form does not send that information anywhere.",
      ],
    },
    {
      heading: "How we use information",
      paragraphs: [
        "Once the form is connected, we will use the details you share only to respond to your request and arrange a demo.",
      ],
    },
    {
      heading: "Medical emergencies",
      paragraphs: [
        "This website does not provide medical advice. In an emergency, call 911. For a mental health crisis, call or text 988.",
      ],
    },
    {
      heading: "Contact",
      paragraphs: [
        "Questions about this notice can be sent to the contact email shown in the site footer.",
      ],
    },
  ],
  backLink: { label: "Back to home", href: "/" },
};
