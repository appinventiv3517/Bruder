import { AnchorHTMLAttributes, forwardRef } from "react";

/**
 * Home-only build: links keep their look but go nowhere. Each renders as an
 * <a> with no href, which browsers treat as a placeholder: not a link, not
 * clickable, not in the tab order. Styles written for `a` still apply, so
 * nothing changes visually. aria-label and aria-current are dropped too: they
 * described a destination that no longer exists, and the content (text, or an
 * image with its alt) remains.
 */
type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean; replace?: boolean; scroll?: boolean };

const Link = forwardRef<HTMLAnchorElement, Props>(function Link(
  { href: _href, prefetch: _p, replace: _r, scroll: _s, onClick: _c, "aria-current": _ac, "aria-label": _label, target: _t, ...rest },
  ref,
) {
  return <a ref={ref} data-link="" {...rest} />;
});

export default Link;
