"use client";

import { useEffect } from "react";

// Luma's script locates its stylesheet through this exact element id.
const SCRIPT_ID = "luma-checkout";

declare global {
  interface Window {
    luma?: { initCheckout?: () => void };
  }
}

/** Turns register links into Luma's in-page checkout. Without it they open luma.com. */
export function LumaCheckout() {
  useEffect(() => {
    if (window.luma?.initCheckout) {
      window.luma.initCheckout();
      return;
    }
    if (document.getElementById(SCRIPT_ID)) return;
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = "https://embed.lu.ma/checkout-button.js";
    script.async = true;
    script.onload = () => window.luma?.initCheckout?.();
    document.body.appendChild(script);
  });
  return null;
}
