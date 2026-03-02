"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";

import { cn } from "./utils";

function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-all outline-none disabled:cursor-not-allowed disabled:opacity-50",
        "data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-blue-600 data-[state=checked]:to-blue-700 data-[state=checked]:shadow-lg data-[state=checked]:shadow-blue-500/30",
        "data-[state=unchecked]:bg-slate-300 data-[state=unchecked]:hover:bg-slate-400",
        "focus-visible:ring-4 focus-visible:ring-blue-200 focus-visible:ring-offset-2",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-all",
          "data-[state=checked]:-translate-x-5 data-[state=unchecked]:translate-x-0",
          "data-[state=checked]:shadow-xl",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
