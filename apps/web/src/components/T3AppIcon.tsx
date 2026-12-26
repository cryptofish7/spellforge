import { BlocksIcon } from "lucide-react";

/** Stands in for the T3 Code GitHub App's own icon, which this fork does not ship. */
export function T3AppIcon(props: { readonly className?: string }) {
  return <BlocksIcon className={props.className} aria-hidden />;
}
