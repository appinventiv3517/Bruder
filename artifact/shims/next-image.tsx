/* eslint-disable @next/next/no-img-element */
type Props = { src: string; alt: string; fill?: boolean; sizes?: string; priority?: boolean; className?: string; [data: `data-${string}`]: string | undefined };

export default function Image({ src, alt, fill, sizes, priority, className, ...rest }: Props) {
  return (
    <img
      src={src}
      alt={alt}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      className={className}
      {...rest}
      style={fill ? { position: "absolute", inset: 0, width: "100%", height: "100%" } : undefined}
    />
  );
}
