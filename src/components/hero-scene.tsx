import Image from "next/image";
import Link from "next/link";
import tall from "@/data/hero-tall.json";
import wide from "@/data/hero-wide.json";
import { getProduct } from "@/lib/catalog";
import { money } from "@/lib/pricing";

type Spot = { slug: string; hex: string; x: number; y: number; w: number; h: number; depth: number };

/** The rendered group photo. Each object is a link; its position comes from the 3D scene (see tools/renders). */
function Scene({ src, spots, width, height, className }: { src: string; spots: Spot[]; width: number; height: number; className: string }) {
  const nearestLast = [...spots].sort((a, b) => b.depth - a.depth);
  return (
    <div className={`relative ${className}`}>
      <Image src={src} alt="" width={width} height={height} sizes="100vw" preload className="h-auto w-full mask-t-from-85%" />
      <ul aria-label="Products in this photo">
        {spots.map((s) => {
          const p = getProduct(s.slug)!;
          const color = p.colors.find((c) => c.hex === s.hex)?.id ?? p.colors[0].id;
          return (
            <li key={s.slug}>
              <Link
                href={`/product/${s.slug}?color=${color}`}
                className="group absolute hover:z-40! focus-visible:z-40!"
                style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, height: `${s.h}%`, zIndex: 1 + nearestLast.indexOf(s) }}
              >
                <span className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-4 py-2 font-semibold opacity-0 shadow-[0_2px_14px_rgb(0_0_0/0.14)] transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {p.name} <span className="font-normal tabular-nums">{money(p.price)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function HeroScene() {
  return (
    <>
      <Scene src="/hero/tall.webp" spots={tall} width={1080} height={1350} className="md:hidden" />
      <Scene src="/hero/wide.webp" spots={wide} width={2400} height={1200} className="max-md:hidden" />
    </>
  );
}
