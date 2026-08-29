"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";

export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <div className="text-xs font-medium text-muted-foreground">{label}</div>
      {children}
    </div>
  );
}

export function IconBtn({
  title,
  onClick,
  disabled,
  children,
  destructive,
}: {
  title: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
  destructive?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={destructive ? "text-destructive hover:text-destructive" : "text-muted-foreground"}
    >
      {children}
    </Button>
  );
}

export function RowControls({
  onUp,
  onDown,
  onRemove,
  upDisabled,
  downDisabled,
}: {
  onUp: () => void;
  onDown: () => void;
  onRemove?: () => void;
  upDisabled?: boolean;
  downDisabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-0.5">
      <IconBtn title="Move up" onClick={onUp} disabled={upDisabled}>
        <ArrowUp />
      </IconBtn>
      <IconBtn title="Move down" onClick={onDown} disabled={downDisabled}>
        <ArrowDown />
      </IconBtn>
      {onRemove && (
        <IconBtn title="Remove" onClick={onRemove} destructive>
          <Trash2 />
        </IconBtn>
      )}
    </div>
  );
}
