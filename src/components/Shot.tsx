import images from "@/data/images.generated.json";
import type { ImageName } from "@/data/projects";
import { asset } from "@/lib/assets";

export function shotProps(name: ImageName) {
  const { widths, width, height } = images[name];
  const src = (w: number) => asset(`img/${name}-${w}.webp`);
  return { src: src(width), srcSet: widths.map((w) => `${src(w)} ${w}w`).join(", "), width, height };
}

type Props = { image: ImageName; alt: string; sizes: string; eager?: boolean; className?: string };

export function Shot({ image, alt, sizes, eager, className }: Props) {
  return (
    // loading comes first so the browser knows it before it sees the source
    <img
      loading={eager ? "eager" : "lazy"}
      decoding={eager ? "sync" : "async"}
      sizes={sizes}
      {...shotProps(image)}
      alt={alt}
      className={className}
    />
  );
}
