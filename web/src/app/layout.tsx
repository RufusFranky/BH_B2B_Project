import "./globals.css";
import React from "react";
import { ToastProvider } from "../components/ui/Toast";

export const metadata = { title: "B2B Portal" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
            {children}
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
