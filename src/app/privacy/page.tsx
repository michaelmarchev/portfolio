import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { MetaLabel } from "@/components/ui/MetaLabel";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

// Privacy policy for "Claude Personal Tools", a Google OAuth app I use only
// on my own account. Google requires a privacy policy URL on this domain to
// move the app out of testing. Not in the nav or the sitemap, and noindex.

export const metadata = {
  ...pageMetadata({
    title: "Privacy",
    description: "Privacy policy for Claude Personal Tools.",
    path: "/privacy",
  }),
  robots: { index: false, follow: false },
};

const POINTS = [
  "Claude Personal Tools is a set of scripts I run on my own computer to read my Gmail, create Gmail drafts, and read and add events in my Google Calendar.",
  "It is used only with my own Google account. It is not offered to anyone else.",
  "Data from Google is read on my computer and is not sold, shared or transferred to third parties, except that content I ask about is passed to the AI assistant I am using at the time.",
  "Access tokens are stored only on my computer. Access can be revoked at any time at myaccount.google.com/permissions.",
  "Use of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements.",
];

export default function PrivacyPage() {
  return (
    <Section space="loose" datum="Privacy" className="pt-12 md:pt-16">
      <Container wide>
        <MetaLabel as="p">Privacy</MetaLabel>
        <h1 className="text-h1 mt-8 max-w-[22ch] text-fg">
          Claude Personal Tools
        </h1>
        <ul className="m-0 mt-10 max-w-[65ch] list-none border-t border-line p-0">
          {POINTS.map((item) => (
            <li
              key={item}
              className="border-b border-line py-4 text-body text-fg-2"
            >
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-8 text-caption text-fg-3">
          Questions:{" "}
          <a href={`mailto:${site.email}`} className="u-link">
            {site.email}
          </a>
        </p>
      </Container>
    </Section>
  );
}
