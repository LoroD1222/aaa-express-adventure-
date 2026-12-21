import Link from "next/link";
import { Arrow } from "@/components/ui";
import type { TravelGuideLink } from "@/lib/travel-guide-links";
import "./travel-guide-links.css";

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
        <li key={link.href}>
          <Link href={link.href} prefetch={false}>
            <span>{link.label}</span><Arrow diagonal />
          </Link>
        </li>
      ))}</ul>
    </nav>
  );
}
