/** Home-only build: there is one page and it never changes. */
export function usePathname() {
  return "/";
}

export function useSearchParams() {
  return new URLSearchParams();
}

export function useRouter() {
  const none = () => {};
  return { push: none, replace: none, back: none, forward: none, refresh: none, prefetch: none };
}

export function notFound(): never {
  throw new Error("Not found");
}
