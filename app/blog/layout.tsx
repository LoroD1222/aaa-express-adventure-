import type { ReactNode } from "react";
import { Navigation } from "@/components/navigation";
import { SiteMain } from "@/components/shell";
import "./blog.css";

export default function BlogLayout({ children }: { children: ReactNode }) {
  return <SiteMain header={<div className="inquiry-header"><Navigation /></div>}>{children}</SiteMain>;
}
