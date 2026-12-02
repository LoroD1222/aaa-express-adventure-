import { Hero, SiteMain } from "@/components/shell";
import { Action } from "@/components/ui";
export default function MissingPage() {
  return (
    <SiteMain>
      <Hero
        node="96:1025"
        title="Page not found"
        description="Find a safari, explore Tanzania’s parks, or speak with our team in Arusha."
        crumb="Page not found"
      >
        <div className="actions">
          <Action href="/safaris">Explore safaris</Action>
          <Action href="/destinations" variant="secondary">
            View destinations
          </Action>
        </div>
      </Hero>
    </SiteMain>
  );
}
