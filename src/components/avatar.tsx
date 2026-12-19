import { avatarGradient, initials } from "@/lib/format";

export function Avatar({
  name,
  src,
  size = 40,
  className = "",
}: {
  name: string;
  src?: string | null;
  size?: number;
  className?: string;
}) {
  const style = { width: size, height: size };

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        style={style}
        loading="lazy"
        className={`shrink-0 rounded-full object-cover ring-1 ring-white/15 ${className}`}
      />
    );
  }

  return (
    <span
      style={{ ...style, fontSize: Math.round(size * 0.36) }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold text-white ring-1 ring-white/15 ${avatarGradient(
        name,
      )} ${className}`}
      aria-label={name}
    >
      {initials(name)}
    </span>
  );
}
