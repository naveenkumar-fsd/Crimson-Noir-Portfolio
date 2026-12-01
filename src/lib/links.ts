import { portfolio } from "../data/portfolio";

/** Safe attributes for links that open another site in a new tab. */
export const externalLinkProps = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;

/** Build a correctly encoded mailto: URL. Spaces and line breaks in subject/body are escaped. */
export function buildMailto(email: string, subject?: string, body?: string): string {
  const params: string[] = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${email}${params.length > 0 ? `?${params.join("&")}` : ""}`;
}

/** Returns the trimmed URL, or undefined when it is missing/blank (so the button can be hidden). */
export function cleanUrl(url?: string): string | undefined {
  const trimmed = url?.trim();
  return trimmed ? trimmed : undefined;
}

export const hasEmail = portfolio.email.trim().length > 0;

/** The site-wide "email me" link — undefined until a real email is set in src/data/portfolio.ts */
export const mailtoHref = hasEmail
  ? buildMailto(portfolio.email, portfolio.contact.subject, portfolio.contact.body)
  : undefined;

/** `npm run dev` shows ADD-markers for missing content; production hides them. */
export const SHOW_MARKERS = import.meta.env.DEV;
