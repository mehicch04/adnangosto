import type { PagePhoto } from "@/content/packagePages";

export function Photo({
  photo,
  priority = false,
  className = "",
}: {
  photo: PagePhoto;
  priority?: boolean;
  className?: string;
}) {
  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet={photo.src} />
      <img
        src={photo.small}
        alt={photo.alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        style={{ "--focus": photo.focus, "--focus-wide": photo.focusWide } as React.CSSProperties}
        className={`absolute inset-0 size-full object-cover object-(--focus) lg:object-(--focus-wide) ${className}`}
      />
    </picture>
  );
}
