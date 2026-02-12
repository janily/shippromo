import { createFileRoute, Link } from "@tanstack/react-router";
import { buttonVariants } from "~/components/ui/button";
import {
  Upload,
  MessageSquare,
  Film,
  Play,
  ArrowRight,
  Sparkles,
  Camera,
  Clapperboard,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-3.5rem)] relative overflow-hidden">
      <div className="noise-overlay"></div>

      {/* Background */}
      <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden bg-background">
        <div className="absolute top-[-20%] right-[-10%] w-[700px] h-[700px] bg-primary/12 rounded-full blur-[160px] animate-blob"></div>
        <div className="absolute bottom-[-15%] left-[-5%] w-[500px] h-[500px] bg-amber-600/8 rounded-full blur-[120px] animate-blob animation-delay-2000"></div>
        {/* Horizontal film-strip lines */}
        <div className="absolute top-[18%] left-0 right-0 h-px bg-primary/10"></div>
        <div className="absolute top-[82%] left-0 right-0 h-px bg-primary/10"></div>
      </div>

      <main className="flex-1 relative z-10">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-6 pt-20 pb-24 md:pt-32 md:pb-32">
          <div className="max-w-3xl">
            <div className="animate-fadeInUp">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium tracking-wide uppercase border border-primary/20 bg-primary/5 text-primary mb-8">
                <Sparkles className="w-3 h-3" />
                AI-Powered Video Creation
              </span>
            </div>

            <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[0.95] mb-6 animate-fadeInUp animation-delay-100">
              <span className="text-foreground">Ship your</span>
              <br />
              <span className="text-gradient-primary">promo video.</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed mb-10 animate-fadeInUp animation-delay-200">
              Upload product images. Describe your vision. Get a cinematic storyboard and AI-generated video clips — ready to publish.
            </p>
            <div className="flex flex-wrap gap-4 animate-fadeInUp animation-delay-300">
              <Link
                to="/sign-up"
                search={{ redirect: "/dashboard/studio" }}
                className={buttonVariants({ size: "lg" }) + " gap-2 font-heading font-semibold"}
              >
                Start Creating
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/sign-in"
                search={{ redirect: "/dashboard/studio" }}
                className={buttonVariants({ variant: "outline", size: "lg" }) + " gap-2"}
              >
                <Play className="w-4 h-4" />
                Sign In
              </Link>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-6xl mx-auto px-6 py-24 border-t border-border/50">
          <div className="mb-16">
            <span className="text-xs font-medium tracking-widest uppercase text-primary mb-3 block">How it works</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">
              Three steps to your promo
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Upload,
                step: "01",
                title: "Upload & Describe",
                desc: "Drop in your product images and tell the AI what kind of promo you want — tone, audience, platform.",
              },
              {
                icon: MessageSquare,
                step: "02",
                title: "Refine the Storyboard",
                desc: "Chat with AI to iterate on shots, camera movements, transitions, and timing until it's right.",
              },
              {
                icon: Film,
                step: "03",
                title: "Generate & Export",
                desc: "Hit generate. Each shot becomes a cinematic video clip, ready to stitch together and publish.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="group relative p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm transition-all duration-300 hover:border-primary/20 hover:bg-card/80"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary transition-colors group-hover:bg-primary/15">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">{item.step}</span>
                </div>
                <h3 className="font-heading text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features strip */}
        <section className="max-w-6xl mx-auto px-6 py-24 border-t border-border/50">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-xs font-medium tracking-widest uppercase text-primary mb-3 block">Built for speed</span>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-6">
                From concept to clip in minutes
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-8">
                No video editing skills needed. ShipPromo handles the creative direction, storyboarding, and generation — you just describe what you want.
              </p>
              <div className="space-y-4">
                {[
                  { icon: Camera, text: "Cinematic camera presets — zoom, pan, orbit, dolly" },
                  { icon: Clapperboard, text: "AI storyboard with shot-by-shot breakdown" },
                  { icon: Sparkles, text: "Powered by Gemini + Seedance for pro results" },
                ].map((f) => (
                  <div key={f.text} className="flex items-start gap-3">
                    <f.icon className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-foreground/80">{f.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Decorative storyboard preview */}
            <div className="relative">
              <div className="rounded-xl border border-border/50 bg-card/30 backdrop-blur-sm p-6 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-3 rounded-lg bg-background/50 border border-border/30"
                  >
                    <div className="w-16 h-10 rounded bg-primary/8 flex items-center justify-center">
                      <Play className="w-4 h-4 text-primary/40" />
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <div className="h-2 bg-foreground/8 rounded-full w-3/4"></div>
                      <div className="h-1.5 bg-foreground/5 rounded-full w-1/2"></div>
                    </div>
                    <span className="font-mono text-[10px] text-muted-foreground">{i * 3 + 2}s</span>
                  </div>
                ))}
              </div>
              {/* Glow behind */}
              <div className="absolute -inset-4 bg-primary/5 rounded-2xl blur-2xl -z-10"></div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-6xl mx-auto px-6 py-24 border-t border-border/50">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
              Ready to ship?
            </h2>
            <p className="text-muted-foreground mb-8">
              Create your first promo video in under 5 minutes. No credit card required.
            </p>
            <Link
              to="/sign-up"
              search={{ redirect: "/dashboard/studio" }}
              className={buttonVariants({ size: "lg" }) + " gap-2 font-heading font-semibold"}
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
