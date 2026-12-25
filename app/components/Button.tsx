import type { ComponentProps } from "react";
export function Button(props: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className="flex items-center gap-2 rounded-xl bg-mint px-5 py-3 font-bold text-navy hover:brightness-95"
      {...props}
    />
  );
}
