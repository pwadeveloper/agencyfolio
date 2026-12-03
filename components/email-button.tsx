"use client";

import type { ComponentProps } from "react";

import { site } from "@/lib/site";

type EmailButtonProps = Omit<ComponentProps<"button">, "type" | "onClick">;

/**
 * Opens the visitor's mail app with a new message to the studio.
 * The address is put together only on click, so it never appears on the page or in its HTML.
 */
export function EmailButton({ className, children, ...props }: EmailButtonProps) {
  const open = () => {
    const [user, domain] = site.mailbox;
    const subject = encodeURIComponent("Project enquiry");
    window.location.href = `mailto:${user}@${domain}?subject=${subject}`;
  };

  return (
    <button
      type="button"
      onClick={open}
      data-cursor-label="Email"
      className={`cursor-pointer ${className ?? ""}`}
      {...props}
    >
      {children}
    </button>
  );
}
