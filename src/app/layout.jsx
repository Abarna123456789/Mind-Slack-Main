import "./globals.css";

export const metadata = {
  title: "MindCarve Connect",
  description: "Internal communication & team collaboration platform for MindCarve Communication",
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-brand-bg font-sans text-brand-text">{children}</body>
    </html>
  );
}
