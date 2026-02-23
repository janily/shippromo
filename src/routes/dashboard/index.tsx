import { createFileRoute, Link } from "@tanstack/react-router";
import { useSession } from "~/hooks/useDevSession";
import { buttonVariants } from "~/components/ui/button";
import { FilmSlate, ArrowRight } from "@phosphor-icons/react";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardHome,
});

function DashboardHome() {
  const { data: session } = useSession();

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground mb-2">
        Welcome back{session?.user?.name ? `, ${session.user.name}` : ""}.
      </h1>
      <p className="text-muted-foreground mb-10">
        Create promo videos from product images with AI.
      </p>

      <Link
        to="/dashboard/studio"
        className="group flex items-center gap-4 p-5 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm transition-all duration-300 hover:border-primary/20 hover:bg-card/80 max-w-md"
      >
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary transition-colors group-hover:bg-primary/15">
          <FilmSlate size={24} />
        </div>
        <div className="flex-1">
          <span className="font-heading font-semibold text-foreground block">Open Studio</span>
          <span className="text-sm text-muted-foreground">Start creating your promo video</span>
        </div>
        <ArrowRight size={16} className="text-muted-foreground group-hover:text-primary transition-colors" />
      </Link>
    </div>
  );
}
