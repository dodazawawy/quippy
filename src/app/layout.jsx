import "./globals.css";

export const metadata = {
  title: "Quippy",
  description: "A quick party game for clever answers.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-fredoka min-h-screen bg-bg-dark overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
