import { MoveHorizontal } from "lucide-react";
import { useState } from "react";

type BeforeAfterProps = {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
};

/** Drag (or use the arrow keys) to slide between the before and after photo. */
export function BeforeAfter({ beforeSrc, afterSrc, beforeAlt, afterAlt }: BeforeAfterProps) {
  const [split, setSplit] = useState(42);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-ink select-none has-focus-visible:ring-3 has-focus-visible:ring-primary sm:aspect-video">
      <img
        src={afterSrc}
        alt={afterAlt}
        width={1792}
        height={1008}
        loading="lazy"
        className="absolute inset-0 size-full object-cover"
      />
      <img
        src={beforeSrc}
        alt={beforeAlt}
        width={1792}
        height={1008}
        loading="lazy"
        className="absolute inset-0 size-full object-cover"
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
      />
      <p className="label absolute top-4 left-4 rounded-sm bg-ink px-2.5 py-1.5 text-ink-foreground">Before</p>
      <p className="label absolute top-4 right-4 rounded-sm bg-hivis px-2.5 py-1.5 text-hivis-foreground">After</p>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-hivis"
        style={{ left: `${split}%` }}
      >
        <span className="absolute top-1/2 left-1/2 inline-flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-hivis text-hivis-foreground">
          <MoveHorizontal className="size-6" />
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={split}
        onChange={(event) => setSplit(Number(event.target.value))}
        aria-label="Slide between the before and after photo"
        className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
    </div>
  );
}
