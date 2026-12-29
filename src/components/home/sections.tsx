import { ArrowUpRight, Check, Phone } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import drivewayBefore from "@/assets/driveway-before.jpg.asset.json";
import driveway from "@/assets/driveway.jpg.asset.json";
import fascia from "@/assets/fascia.jpg.asset.json";
import gutters from "@/assets/gutters.jpg.asset.json";
import hero from "@/assets/hero.jpg.asset.json";
import roofline from "@/assets/roofline.jpg.asset.json";
import windows from "@/assets/windows.jpg.asset.json";
import { getAssetUrl } from "@/lib/assets";
import { business, fullMonty, windowPackages } from "@/lib/business";
import { cn } from "@/lib/utils";

import { BeforeAfter } from "./before-after";
import { CallButton, LogoMark, WhatsAppButton, WhatsAppIcon } from "./brand";
import { Reveal } from "./reveal";

const shell = "mx-auto w-full max-w-[100rem] px-5 lg:px-10";

function SectionHead({ index, tag, children }: { index: string; tag: string; children: ReactNode }) {
  return (
    <Reveal>
      <p className="label flex items-center gap-3">
        <span className="text-primary">{index}</span>
        <span aria-hidden="true" className="h-px w-8 bg-current opacity-40" />
        <span>{tag}</span>
      </p>
      <h2 className="display mt-5 text-[clamp(3.25rem,9.5vw,9rem)]">{children}</h2>
    </Reveal>
  );
}

const bandWords = ["Windows", "Gutters", "Fascias", "Soffits", "Driveways", "Patios", "Conservatories"] as const;

/** A strip of lettering that slides sideways as the page scrolls (never on its own). */
export function ScrollBand() {
  const track = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      el.style.transform = `translate3d(${(-Math.min(1, Math.max(0, progress)) * 28).toFixed(2)}%, 0, 0)`;
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden="true" className="overflow-hidden bg-hivis py-4 text-hivis-foreground lg:py-6">
      <p ref={track} className="display flex w-max gap-8 text-5xl will-change-transform lg:gap-12 lg:text-8xl">
        {[...bandWords, ...bandWords].map((word, index) => (
          <span key={`${word}-${index}`} className="flex items-center gap-8 lg:gap-12">
            {word}
            <span className="size-3 rounded-full bg-primary lg:size-5" />
          </span>
        ))}
      </p>
    </div>
  );
}

const services = [
  {
    title: "Window cleaning",
    text: "Homes and commercial premises. Glass, frames and sills, left spotless.",
    image: getAssetUrl(windows),
    alt: "A water-fed pole brush washing an upstairs window",
  },
  {
    title: "Gutter clearing & repairs",
    text: "Full gutter emptying, downpipe unblocking and leak fixes.",
    image: getAssetUrl(gutters),
    alt: "A gutter vacuum clearing a white gutter under a slate roof",
  },
  {
    title: "Fascia, soffit & cladding",
    text: "The whole roofline washed back to white.",
    image: getAssetUrl(fascia),
    alt: "A brush washing white fascia and soffit boards",
  },
  {
    title: "Driveway & patio jet washing",
    text: "Block paving and imprinted concrete pressure washed, kiln-dried re-sanding, resin soak-away cleaning and graffiti removal.",
    image: getAssetUrl(driveway),
    alt: "A pressure washer lifting moss from block paving",
  },
  {
    title: "Conservatory roofs",
    text: "Moss, algae and weathering safely removed from glass and polycarbonate.",
    image: getAssetUrl(roofline),
    alt: "A clean white conservatory with a glass roof",
  },
] as const;

export function Services() {
  const [active, setActive] = useState<number | null>(null);
  const preview = useRef<HTMLDivElement>(null);

  // The photo trails the cursor with a little lag; only on devices with a mouse.
  useEffect(() => {
    const el = preview.current;
    if (!el) return;
    const pos = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let frame = 0;
    const tick = () => {
      frame = 0;
      pos.x += (pos.targetX - pos.x) * 0.14;
      pos.y += (pos.targetY - pos.y) * 0.14;
      const lean = Math.max(-8, Math.min(8, (pos.targetX - pos.x) * 0.05));
      el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`;
      if (Math.abs(pos.targetX - pos.x) + Math.abs(pos.targetY - pos.y) > 0.5) frame = requestAnimationFrame(tick);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pos.targetX = event.clientX;
      pos.targetY = event.clientY;
      frame ||= requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section id="services" className={cn(shell, "pt-24 lg:pt-40")}>
      <SectionHead index="01" tag="What we clean">
        Roofline
        <br />
        to driveway.
      </SectionHead>
      <ul className="mt-12 border-t border-foreground lg:mt-20" onPointerLeave={() => setActive(null)}>
        {services.map((service, index) => (
          <li
            key={service.title}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setActive(index);
            }}
            className="group border-b border-foreground"
          >
            <Reveal className="grid gap-5 py-7 lg:grid-cols-[5rem_minmax(0,1.3fr)_minmax(0,1fr)_auto] lg:items-center lg:gap-10 lg:py-9">
              <p className="label text-primary">0{index + 1}</p>
              <h3 className="display text-[clamp(2.5rem,5vw,5rem)] transition-colors fine:group-hover:text-primary">
                {service.title}
              </h3>
              <p className="max-w-md text-lg leading-relaxed text-muted-foreground">{service.text}</p>
              <ArrowUpRight
                aria-hidden="true"
                className="hidden size-10 transition-transform duration-300 fine:block fine:group-hover:rotate-45 fine:group-hover:text-primary"
              />
              <img
                src={service.image}
                alt={service.alt}
                width={1100}
                height={825}
                loading="lazy"
                className="aspect-[4/3] w-full rounded-md object-cover fine:hidden"
              />
            </Reveal>
          </li>
        ))}
      </ul>
      <div
        ref={preview}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-40 hidden will-change-transform fine:block"
      >
        <div
          className={cn(
            "relative -mt-36 ml-8 aspect-[4/3] w-88 overflow-hidden rounded-md shadow-(--shadow-preview) transition-[opacity,scale] duration-300",
            active === null ? "scale-75 opacity-0" : "scale-100 opacity-100",
          )}
        >
          {services.map((service, index) => (
            <img
              key={service.title}
              src={service.image}
              alt=""
              loading="lazy"
              className={cn(
                "absolute inset-0 size-full object-cover transition-opacity duration-300",
                active === index ? "opacity-100" : "opacity-0",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Proof() {
  return (
    <section id="proof" className={cn(shell, "pt-24 lg:pt-40")}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end">
        <SectionHead index="02" tag="Before & after">
          Same house.
          <br />
          One visit.
        </SectionHead>
        <Reveal>
          <p className="max-w-md text-lg leading-relaxed text-muted-foreground lg:pb-3">
            Slide across to see a mossy drive and clogged gutters come back to life. On every
            gutter job we send you before and after photos, so you see the work without climbing
            a ladder.
          </p>
        </Reveal>
      </div>
      <Reveal className="mt-10 lg:mt-16">
        <BeforeAfter
          beforeSrc={getAssetUrl(drivewayBefore)}
          afterSrc={getAssetUrl(hero)}
          beforeAlt="A weathered home with a moss-covered driveway and overgrown gutters"
          afterAlt="The same home with a spotless block-paved driveway and clear gutters"
        />
        <p className="label mt-4 text-muted-foreground">Illustrative example</p>
      </Reveal>
    </section>
  );
}

const steps = [
  {
    title: "Message us",
    text: "Send a WhatsApp or ring. You get a free quote, no visit needed for most jobs.",
  },
  {
    title: "We text the day before",
    text: "A reminder lands on your phone the day before we arrive, so the gate's open and nobody's surprised.",
  },
  {
    title: "Photo proof",
    text: "Every gutter job ends with before and after photos sent straight to you.",
  },
] as const;

const credentials = [
  "5.0 out of 5 on Google, 100% five-star feedback",
  "Public liability insured",
  "Member of the Gutter Cleaning Association",
] as const;

export function Process() {
  return (
    <section className={cn(shell, "pt-24 lg:pt-40")}>
      <SectionHead index="03" tag="How it works">
        No chasing.
        <br />
        No guessing.
      </SectionHead>
      <ol className="mt-12 grid gap-px overflow-hidden rounded-md border border-foreground bg-foreground lg:mt-20 lg:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="bg-background p-7 lg:p-10">
            <Reveal>
              <p className="display text-8xl text-primary lg:text-9xl">{index + 1}</p>
              <h3 className="display mt-8 text-4xl lg:text-5xl">{step.title}</h3>
              <p className="mt-4 max-w-sm text-lg leading-relaxed text-muted-foreground">{step.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
      <ul className="mt-8 grid gap-x-10 gap-y-3 sm:grid-cols-3">
        {credentials.map((item) => (
          <li key={item} className="flex items-start gap-3 font-semibold">
            <Check className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Pricing() {
  return (
    <section id="prices" className="mt-24 bg-primary text-primary-foreground lg:mt-40">
      <div className={cn(shell, "py-20 lg:py-32")}>
        <Reveal>
          <p className="label flex items-center gap-3">
            <span className="text-hivis">04</span>
            <span aria-hidden="true" className="h-px w-8 bg-current opacity-50" />
            <span>Prices</span>
          </p>
          <h2 className="display mt-5 text-[clamp(3.25rem,9.5vw,9rem)]">
            Said up front.
            <br />
            <span className="text-hivis">Nothing hidden.</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-5 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          <ul className="grid content-start border-t border-primary-foreground/40">
            {windowPackages.map((pack) => (
              <li key={pack.name} className="border-b border-primary-foreground/40 py-8 lg:py-10">
                <Reveal className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-6">
                  <div className="min-w-0">
                    <p className="label text-primary-foreground/80">Window clean</p>
                    <h3 className="display mt-3 text-4xl lg:text-5xl">{pack.name}</h3>
                    <p className="mt-3 text-lg text-primary-foreground/85">{pack.note}</p>
                  </div>
                  <p className="display text-[clamp(5rem,9vw,9rem)]">{pack.price}</p>
                </Reveal>
              </li>
            ))}
          </ul>
          <Reveal className="rounded-md bg-hivis p-7 text-hivis-foreground sm:p-10 lg:p-12">
            <p className="label">{fullMonty.tagline} &middot; limited slots</p>
            <h3 className="display mt-4 text-[clamp(3.5rem,8vw,8rem)]">The {fullMonty.name}</h3>
            <ul className="mt-8 grid gap-x-8 border-t border-hivis-foreground sm:grid-cols-2">
              {fullMonty.includes.map((item) => (
                <li key={item} className="flex items-start gap-3 border-b border-hivis-foreground/30 py-4 text-lg font-semibold">
                  <Check className="mt-1 size-5 shrink-0" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
              <p className="display text-[clamp(6rem,12vw,12rem)]">{fullMonty.price}</p>
              <a
                href={business.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-14 items-center justify-center gap-2.5 rounded-md bg-ink px-7 font-semibold text-ink-foreground transition hover:bg-primary focus-visible:ring-3 focus-visible:ring-primary focus-visible:outline-hidden"
              >
                <WhatsAppIcon />
                Claim the £260 bundle
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <footer id="contact" className="bg-ink text-ink-foreground">
      <div className={cn(shell, "pt-20 pb-32 md:pb-12 lg:pt-32")}>
        <Reveal>
          <p className="label flex items-center gap-3">
            <span className="text-hivis">05</span>
            <span aria-hidden="true" className="h-px w-8 bg-current opacity-50" />
            <span>Free quote</span>
          </p>
          <h2 className="display mt-5 text-[clamp(4rem,14vw,14rem)]">
            Let&rsquo;s get it
            <br />
            <span className="text-hivis">gleaming.</span>
          </h2>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <WhatsAppButton />
            <CallButton />
          </div>
        </Reveal>

        <div className="mt-20 grid gap-12 border-t border-ink-line pt-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <p className="label text-ink-muted">Areas we cover</p>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
              {business.areas.map((area) => (
                <li key={area} className="display text-4xl lg:text-5xl">
                  {area}
                </li>
              ))}
            </ul>
          </div>
          <dl className="grid content-start gap-6">
            <ContactRow label="Mobile / WhatsApp" href={business.mobileTel}>
              {business.mobileIntl}
            </ContactRow>
            <ContactRow label="Landline" href={business.landlineTel}>
              {business.landlineDisplay}
            </ContactRow>
            <ContactRow label="Email" href={`mailto:${business.email}`}>
              {business.email}
            </ContactRow>
          </dl>
          <address className="not-italic">
            <p className="label text-ink-muted">Based at</p>
            <p className="mt-2 text-xl leading-relaxed font-semibold">
              {business.addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
              {business.postcode}, {business.country}
            </p>
          </address>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-ink-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <LogoMark className="size-8" />
            <span className="font-semibold">{business.name}</span>
          </div>
          <p className="label text-ink-muted">
            &copy; {new Date().getFullYear()} {business.name}
          </p>
        </div>
      </div>
    </footer>
  );
}

function ContactRow({ label, href, children }: { label: string; href: string; children: string }) {
  return (
    <div className="min-w-0">
      <dt className="label text-ink-muted">{label}</dt>
      <dd className="mt-2">
        <a href={href} className="text-xl font-semibold break-all underline-offset-4 hover:text-hivis hover:underline">
          {children}
        </a>
      </dd>
    </div>
  );
}

/** Phones get Call and WhatsApp pinned to the bottom of the screen. */
export function MobileActionBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-ink-line bg-ink px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <div className="grid grid-cols-2 gap-3">
        <a
          href={business.mobileTel}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-ink-foreground/45 font-semibold text-ink-foreground"
        >
          <Phone className="size-4.5" aria-hidden="true" />
          Call
        </a>
        <a
          href={business.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-whatsapp font-semibold text-whatsapp-foreground"
        >
          <WhatsAppIcon />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
