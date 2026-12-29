import { ClientOnly } from "@tanstack/react-router";
import { Pause, Play, Star } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";

import hero from "@/assets/hero.jpg.asset.json";
import homeLoop from "@/assets/home-loop.mp4.asset.json";
import { getAssetUrl } from "@/lib/assets";
import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

import { CallButton, LogoMark, WhatsAppButton } from "./brand";

const GlassPane = lazy(() => import("./glass-pane"));

const nav = [
  { href: "#services", label: "Services" },
  { href: "#proof", label: "Before & after" },
  { href: "#prices", label: "Prices" },
  { href: "#contact", label: "Contact" },
] as const;

const heroUrl = getAssetUrl(hero);
const homeLoopUrl = getAssetUrl(homeLoop);

export function SiteHeader() {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 text-ink-foreground transition-colors duration-300",
        solid ? "bg-ink" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[100rem] items-center justify-between gap-4 px-5 lg:h-20 lg:px-10">
        <a href="#top" className="flex min-w-0 items-center gap-3" aria-label={`${business.name} home`}>
          <LogoMark className="size-9 shrink-0" />
          <span className="flex min-w-0 flex-col leading-none">
            <span className="font-display text-2xl font-black uppercase">FAB</span>
            <span className="label truncate text-[0.6rem] text-ink-foreground/80">Windows &amp; Gutters</span>
          </span>
        </a>
        <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
          {nav.map((item) => (
            <a key={item.href} href={item.href} className="label transition-colors hover:text-hivis">
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-5">
          <a href={business.mobileTel} className="font-display text-xl font-bold tracking-wide hover:text-hivis">
            {business.mobileDisplay}
          </a>
          <WhatsAppButton size="md" className="hidden md:inline-flex">
            Free quote
          </WhatsAppButton>
        </div>
      </div>
    </header>
  );
}

export function Hero() {
  const [paused, setPaused] = useState(false);

  return (
    <section id="top" className="relative isolate flex min-h-[40rem] flex-col justify-end overflow-hidden bg-ink text-ink-foreground touch-pan-y h-svh">
      <div className="absolute inset-0 -z-10">
        <img
          src={heroUrl}
          alt="A red-brick semi-detached home with spotless windows and a freshly washed block-paved driveway"
          width={1792}
          height={1008}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
        <ClientOnly fallback={null}>
          <Suspense fallback={null}>
            <GlassPane photoUrl={heroUrl} videoUrl={homeLoopUrl} paused={paused} />
          </Suspense>
        </ClientOnly>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: "var(--gradient-hero-scrim)" }}
        />
      </div>

      <div className="mx-auto w-full max-w-[100rem] px-5 pb-28 md:pb-12 lg:px-10 lg:pb-14">
        <p className="label inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-sm bg-ink/80 px-3 py-2">
          <span className="inline-flex items-center gap-1.5 text-hivis">
            <Star className="size-3.5 fill-current" aria-hidden="true" />
            5.0 on Google
          </span>
          <span aria-hidden="true" className="h-px w-8 bg-ink-foreground/50" />
          <span>Bilston, West Midlands</span>
        </p>
        <h1 className="display mt-5 text-[clamp(3rem,14vw,14rem)]">
          Clean you can
          <br />
          see <span className="text-hivis">through.</span>
        </h1>
        <div className="mt-6 grid gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <p className="max-w-xl leading-relaxed text-ink-foreground/90 sm:text-lg">
            Windows, gutters, fascias and driveways across Bilston, Coseley, Wolverhampton and
            Walsall. A reminder text the day before, photo proof when we&rsquo;re done.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <WhatsAppButton />
            <CallButton />
          </div>
        </div>
      </div>

      <div className="absolute top-20 right-5 flex items-center gap-3 lg:top-28 lg:right-10">
        <p className="label rounded-sm bg-ink/80 px-3 py-2">
          <span className="hidden sm:inline">Drag across the glass to wipe it</span>
          <span className="sm:hidden">Swipe to wipe</span>
        </p>
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? "Play background video" : "Pause background video"}
          className="inline-flex size-10 items-center justify-center rounded-full border border-ink-foreground/50 bg-ink/80 transition-colors hover:bg-ink-foreground hover:text-ink focus-visible:ring-3 focus-visible:ring-hivis focus-visible:outline-hidden motion-reduce:hidden"
        >
          {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
        </button>
      </div>
    </section>
  );
}
