import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LogSpace Community",
  description: "Share and discover developer logs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased bg-background text-foreground`}>
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            disableTransitionOnChange
          >
            <div className="flex flex-col min-h-screen">
              <Navbar />
              <main className="flex-grow container mx-auto px-4 py-8">
                {children}
              </main>
              <footer className="border-t border-border py-8 mt-auto">
                 <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                    <p>© 2026 LogSpace Community</p>
                    <div className="flex space-x-6 mt-4 md:mt-0">
                       <span className="hover:text-primary transition-colors cursor-pointer">Terms</span>
                       <span className="hover:text-primary transition-colors cursor-pointer">Privacy</span>
                       <span className="hover:text-primary transition-colors cursor-pointer">Contact</span>
                    </div>
                 </div>
              </footer>
            </div>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
