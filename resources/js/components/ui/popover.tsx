"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover"; // ✅ بدون @1.1.6
import { cn } from "./utils";

/** Root */
const Popover = PopoverPrimitive.Root;

/** Trigger */
const PopoverTrigger = PopoverPrimitive.Trigger;

/** Content */
const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> & {
    align?: "start" | "center" | "end";
    sideOffset?: number;
  }
>(function PopoverContent(
  { className, align = "center", sideOffset = 4, ...props },
  ref
) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        data-slot="popover-content"
        className={cn(
          // ألوان/حدود
          "z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none",
          // أنيميشن حالات الفتح/الغلق
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          // اتجاهات السلايد
          "data-[side=bottom]:slide-in-from-top-2",
          "data-[side=left]:slide-in-from-right-2",
          "data-[side=right]:slide-in-from-left-2",
          "data-[side=top]:slide-in-from-bottom-2",
          // origin من متغير Radix (صياغة Tailwind الصحيحة)
          "origin-[var(--radix-popover-content-transform-origin)]",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
});

/** Anchor (اختياري) */
const PopoverAnchor = PopoverPrimitive.Anchor;

/** Close (اختياري) */
const PopoverClose = PopoverPrimitive.Close;

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor, PopoverClose };
