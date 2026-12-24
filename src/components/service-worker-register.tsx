"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      const register = () => {
        void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
      };
      window.addEventListener("load", register);
      return () => window.removeEventListener("load", register);
    }
    return undefined;
  }, []);

  return null;
}
