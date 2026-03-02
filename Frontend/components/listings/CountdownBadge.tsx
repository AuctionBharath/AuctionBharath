"use client";

import { useEffect, useState } from "react";
import { getTimeLeft } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface CountdownBadgeProps {
  endDate: string | Date;
  className?: string;
}

export function CountdownBadge({ endDate, className }: CountdownBadgeProps) {
  const [left, setLeft] = useState(getTimeLeft(endDate));

  useEffect(() => {
    const t = setInterval(() => setLeft(getTimeLeft(endDate)), 1000);
    return () => clearInterval(t);
  }, [endDate]);

  if (left.expired) {
    return (
      <span className={cn("rounded bg-muted px-2 py-0.5 text-xs font-medium", className)}>
        Ended
      </span>
    );
  }

  return (
    <span
      className={cn(
        "rounded bg-primary/90 text-primary-foreground px-2 py-0.5 text-xs font-medium",
        className
      )}
    >
      {left.days}d {left.hours}h {left.minutes}m
    </span>
  );
}
