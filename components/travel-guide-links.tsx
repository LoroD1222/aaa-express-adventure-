import Link from "next/link";
import { Arrow } from "@/components/ui";
import type { TravelGuideLink } from "@/lib/travel-guide-links";
import "./travel-guide-links.css";

export function TravelGuidePill({ href, label }: TravelGuideLink) {
  return (
    <Link className="travel-guide-pill" href={href} prefetch={false}>
      <Arrow diagonal />
      <span>{label}</span>
    </Link>
  );
}

export function TravelGuideLinks({ links, label, className = "" }: {
  links: readonly TravelGuideLink[];
  label: string;
  className?: string;
}) {
  if (!links.length) return null;
  return (
    <nav className={`travel-guide-links ${className}`.trim()} aria-label={label}>
      <p>{label}</p>
      <ul>{links.map(link => (
        <li key={link.href}><TravelGuidePill {...link} /></li>
      ))}</ul>
    </nav>
  );
}
