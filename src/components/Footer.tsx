import { Video } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-background/80">
      <div className="max-w-6xl mx-auto px-6 py-6">
        <div className="flex flex-col items-center justify-between gap-3 md:flex-row">
          <div className="flex items-center gap-2">
            <Video className="h-4 w-4 text-primary" />
            <span className="font-heading font-bold text-sm text-foreground tracking-tight">
              Ship<span className="text-primary">Promo</span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} ShipPromo
          </p>
        </div>
      </div>
    </footer>
  );
}
