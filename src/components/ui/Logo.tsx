import { Link } from 'react-router-dom';

/**
 * The official Orakzai Star Properties LLC logo, used unmodified (margins trimmed only).
 * The artwork has a white ground, so on dark surfaces it sits on a pearl plaque instead of
 * being recoloured.
 */
type Props = { to?: string; className?: string; plaque?: boolean; height?: number; eager?: boolean };

export function Logo({ to = '/', className = '', plaque = false, height = 56, eager = true }: Props) {
  const img = (
    <picture>
      <source srcSet="/brand/osp-logo.webp" type="image/webp" />
      <img
        src="/brand/osp-logo.png"
        alt="Orakzai Star Properties LLC"
        width={Math.round(height * 1.551)}
        height={height}
        style={{ height, width: 'auto' }}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="block select-none"
        draggable={false}
        data-logo
      />
    </picture>
  );
  const body = plaque ? (
    <span className="inline-flex rounded-xl bg-white p-2 shadow-[0_0_0_1px_rgba(212,160,23,.35),0_14px_30px_-14px_rgba(0,0,0,.6)]">{img}</span>
  ) : (
    img
  );
  return to ? (
    <Link to={to} className={`inline-flex shrink-0 ${className}`} aria-label="Orakzai Star Properties LLC — home">
      {body}
    </Link>
  ) : (
    <span className={`inline-flex shrink-0 ${className}`}>{body}</span>
  );
}
