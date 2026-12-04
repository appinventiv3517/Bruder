import { useRoute } from "../router";

export function usePathname() {
  return useRoute().path;
}

export function useSearchParams() {
  return new URLSearchParams(useRoute().query);
}

export function notFound(): never {
  throw new Error("Not found");
}
