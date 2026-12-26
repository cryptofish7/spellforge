import type { SVGProps } from "react";

/** Spellforge's mark: a spark over an anvil. The name is upstream's, so its callers stay unchanged. */
export function T3Wordmark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="4 0 56 64" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M32 2 L37 17 L52 22 L37 27 L32 42 L27 27 L12 22 L27 17 Z M6 46 H58 C56 53 48 56 40 56 V58 H46 V62 H18 V58 H24 V56 C16 56 8 53 6 46 Z"
        fill="currentColor"
      />
    </svg>
  );
}
