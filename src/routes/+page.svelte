<script lang="ts">
// Fixed (not random) so the prerendered HTML and the client agree. Skip the sun's disc.
const stars = Array.from({ length: 36 }, (_, i) => ({
  x: (i * 377 + 40) % 1600,
  y: ((i * 211) % 340) + 18,
  r: 0.9 + (i % 3) * 0.55,
  delay: ((i * 0.37) % 4).toFixed(2),
  dur: (2.6 + (i % 4) * 0.9).toFixed(1),
})).filter((s) => Math.hypot(s.x - 1040, s.y - 260) > 130);

let root: HTMLElement;

// Pointer -> CSS variables. --mx/--my (-1..1, eased) drive parallax; --px/--py place the light.
$effect(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;
  let raf = 0;

  const tick = () => {
    x += (tx - x) * 0.07;
    y += (ty - y) * 0.07;
    root.style.setProperty("--mx", x.toFixed(4));
    root.style.setProperty("--my", y.toFixed(4));
    raf =
      Math.abs(tx - x) + Math.abs(ty - y) > 0.0005
        ? requestAnimationFrame(tick)
        : 0;
  };

  const move = (e: PointerEvent) => {
    tx = (e.clientX / innerWidth) * 2 - 1;
    ty = (e.clientY / innerHeight) * 2 - 1;
    root.style.setProperty("--px", `${e.clientX}px`);
    root.style.setProperty("--py", `${e.clientY}px`);
    root.style.setProperty("--glow", "1");
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const leave = () => root.style.setProperty("--glow", "0");

  addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", leave);
  };
});
</script>

<style>
/* Each layer shifts with the pointer by --d px (deeper = bigger shift). */
.layer {
  transform: translate3d(
    calc(var(--mx, 0) * var(--d) * 1px),
    calc(var(--my, 0) * var(--d) * 0.45px),
    0
  );
  will-change: transform;
}
.glow-light {
  background: radial-gradient(
    460px circle at var(--px, 50%) var(--py, 50%),
    rgb(236 226 203 / 0.16),
    transparent 70%
  );
  opacity: var(--glow, 0);
  transition: opacity 0.7s ease;
}
.cartouche {
  transform: translate(calc(var(--mx, 0) * -7px), calc(var(--my, 0) * -4px));
  box-shadow: calc(6px - var(--mx, 0) * 5px) calc(6px - var(--my, 0) * 4px) 0 0
    rgb(0 0 0 / 0.35);
}

.box {
  transform-box: fill-box;
  transform-origin: center;
}
.rise {
  animation: rise 2.8s cubic-bezier(0.16, 1, 0.3, 1) both;
}
.halo {
  animation: breathe 7s ease-in-out infinite alternate;
}
.star {
  animation: twinkle var(--dur) ease-in-out var(--delay) infinite alternate;
}
.drift-a {
  animation: drift 22s ease-in-out infinite alternate;
}
.drift-b {
  animation: drift 30s ease-in-out -9s infinite alternate-reverse;
}
.swell {
  animation: swell 9s linear infinite;
}
.fade-up {
  animation: fade-up 1.1s ease-out 0.3s both;
}
.fade-in {
  animation: fade-in 1.4s ease-out 1.2s both;
}

@keyframes rise {
  from {
    transform: translateY(140px);
    opacity: 0;
  }
}
@keyframes breathe {
  to {
    transform: scale(1.12);
    opacity: 0.7;
  }
}
@keyframes twinkle {
  from {
    opacity: 0.15;
  }
  to {
    opacity: 0.95;
  }
}
@keyframes drift {
  from {
    transform: translateX(-70px);
  }
  to {
    transform: translateX(70px);
  }
}
@keyframes swell {
  to {
    transform: translateX(80px); /* one pattern period: seamless loop */
  }
}
@keyframes fade-up {
  from {
    opacity: 0;
    translate: 0 14px;
  }
}
@keyframes fade-in {
  from {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rise,
  .halo,
  .star,
  .drift-a,
  .drift-b,
  .swell,
  .fade-up,
  .fade-in {
    animation: none;
  }
  .glow-light {
    display: none;
  }
}
</style>

<main bind:this={root} class="relative isolate min-h-svh overflow-hidden">
  <!-- Woodblock scene: banded sky, vermilion sun, snow-capped peak, mist, patterned sea. -->
  <svg
    class="absolute inset-0 -z-10 h-full w-full"
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0b1424" />
        <stop offset=".55" stop-color="#1b3050" />
        <stop offset=".85" stop-color="#4d6a91" />
        <stop offset="1" stop-color="#6d86a6" />
      </linearGradient>
      <linearGradient id="peak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3a5a86" />
        <stop offset=".6" stop-color="#1f3556" />
        <stop offset="1" stop-color="#14233a" />
      </linearGradient>
      <radialGradient id="mist">
        <stop offset="0" stop-color="#ece2cb" stop-opacity=".3" />
        <stop offset="1" stop-color="#ece2cb" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="halo">
        <stop offset="0" stop-color="#c9442b" stop-opacity=".45" />
        <stop offset="1" stop-color="#c9442b" stop-opacity="0" />
      </radialGradient>
      <pattern id="waves" width="80" height="40" patternUnits="userSpaceOnUse">
        <g fill="none" stroke="#ece2cb" stroke-opacity=".16" stroke-width="1.5">
          <circle cx="40" cy="40" r="36" />
          <circle cx="40" cy="40" r="26" />
          <circle cx="40" cy="40" r="16" />
          <circle cx="0" cy="20" r="36" />
          <circle cx="0" cy="20" r="26" />
          <circle cx="0" cy="20" r="16" />
          <circle cx="80" cy="20" r="36" />
          <circle cx="80" cy="20" r="26" />
          <circle cx="80" cy="20" r="16" />
        </g>
      </pattern>
      <clipPath id="sea">
        <path
          d="M-160 760 C200 740 400 780 640 764 C880 748 1080 786 1320 766 C1460 756 1540 762 1760 768 L1760 900 L-160 900 Z"
        />
      </clipPath>
      <filter id="grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency=".9"
          numOctaves="2"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </defs>

    <rect x="-160" y="-60" width="1920" height="1000" fill="url(#sky)" />

    <!-- stars -->
    <g class="layer" style="--d: 4">
      {#each stars as s, i (i)}
        <circle
          class="star box"
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill="#ece2cb"
          style="--dur: {s.dur}s; --delay: {s.delay}s"
        />
      {/each}
    </g>

    <!-- sun: flat disc, slightly off-register like a misaligned print -->
    <g class="layer" style="--d: 10">
      <g class="rise box">
        <circle class="halo box" cx="1040" cy="260" r="230" fill="url(#halo)" />
        <circle cx="1040" cy="260" r="92" fill="#c9442b" />
        <circle
          cx="1044"
          cy="264"
          r="92"
          fill="none"
          stroke="#ece2cb"
          stroke-opacity=".25"
          stroke-width="2"
        />
      </g>
    </g>

    <!-- distant ridge -->
    <g class="layer" style="--d: 8">
      <path
        d="M-160 690 C180 650 300 610 440 640 C560 664 640 700 800 690 C960 680 1060 620 1200 636 C1340 652 1460 690 1760 670 L1760 900 L-160 900 Z"
        fill="#2a4468"
        opacity=".7"
      />
    </g>

    <!-- peak -->
    <g class="layer" style="--d: 16">
      <path
        d="M180 760 C420 740 620 500 752 318 L778 286 Q800 276 822 286 L848 318 C980 500 1180 740 1420 760 L1420 900 L180 900 Z"
        fill="url(#peak)"
      />
      <!-- snow cap, jagged lower edge -->
      <path
        d="M742 330 C752 310 764 296 778 286 Q800 276 822 286 C836 296 848 310 858 330 L846 342 L834 326 L820 352 L806 330 L792 356 L778 330 L764 348 L752 336 Z"
        fill="#ece2cb"
      />
      <!-- faint shadow ribs down the slope -->
      <g
        stroke="#0b1424"
        stroke-opacity=".22"
        stroke-width="3"
        fill="none"
        stroke-linecap="round"
      >
        <path d="M780 350 C740 470 660 600 560 720" />
        <path d="M800 360 C800 480 780 620 760 740" />
        <path d="M822 350 C860 470 940 600 1050 720" />
      </g>
    </g>

    <!-- mist bands drift slowly in opposite directions -->
    <g class="layer" style="--d: 26">
      <g class="drift-a">
        <ellipse cx="800" cy="570" rx="900" ry="22" fill="url(#mist)" />
      </g>
      <g class="drift-b">
        <ellipse cx="800" cy="650" rx="900" ry="16" fill="url(#mist)" />
      </g>
    </g>

    <!-- sea: pattern slides sideways inside the shoreline clip -->
    <g class="layer" style="--d: 38">
      <path
        d="M-160 760 C200 740 400 780 640 764 C880 748 1080 786 1320 766 C1460 756 1540 762 1760 768 L1760 900 L-160 900 Z"
        fill="#101c30"
      />
      <g clip-path="url(#sea)">
        <rect
          class="swell"
          x="-240"
          y="700"
          width="2080"
          height="220"
          fill="url(#waves)"
        />
      </g>
      <rect
        x="-160"
        y="840"
        width="1920"
        height="80"
        fill="#0b1424"
        opacity=".6"
      />
    </g>
  </svg>

  <!-- lantern light that follows the pointer -->
  <div
    class="glow-light pointer-events-none absolute inset-0 -z-10 mix-blend-screen"
    aria-hidden="true"
  ></div>

  <!-- paper grain over everything -->
  <svg
    class="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-[.16] mix-blend-overlay"
    aria-hidden="true"
  >
    <rect width="100%" height="100%" filter="url(#grain)" />
  </svg>

  <!-- title cartouche -->
  <header class="fade-up absolute top-6 left-6 sm:top-12 sm:left-12">
    <div
      class="cartouche bg-paper text-ink border-ink/70 border-2 border-double px-6 py-5 sm:px-9 sm:py-7"
    >
      <h1 class="text-4xl leading-none font-semibold tracking-wide sm:text-6xl">
        OpenFugaku
      </h1>
      <p
        class="text-ink/70 mt-3 text-sm tracking-[.3em] uppercase sm:text-base"
      >
        Coming soon
      </p>
    </div>
  </header>

  <a
    class="fade-in text-paper-dim hover:text-paper absolute bottom-6 left-1/2 -translate-x-1/2 text-sm tracking-wide underline underline-offset-4"
    href="https://github.com/openfugaku"
  >
    github.com/openfugaku
  </a>
</main>
