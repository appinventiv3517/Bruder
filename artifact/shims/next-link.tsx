import { AnchorHTMLAttributes, forwardRef } from "react";
import { hrefToName, navigate } from "../router";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean };

const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, onClick, prefetch: _p, ...rest }, ref) {
  const r = hrefToName(href);
  return (
    <a
      ref={ref}
      href={r ? `#${r.name}` : href}
      onClick={(e) => {
        onClick?.(e);
        if (!r || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(href);
      }}
      {...rest}
    />
  );
});

export default Link;
