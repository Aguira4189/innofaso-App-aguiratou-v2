import "./globals.css";
import Header   from "@/components/Header";
import StatusBar from "@/components/StatusBar";

export const metadata = {
  title: "InnoFaso — Surveillance microbiologique",
  description: "Centre de surveillance microbiologique InnoFaso",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <Header />
        <StatusBar />
        <main className="page-body">{children}</main>
      </body>
    </html>
  );
}
