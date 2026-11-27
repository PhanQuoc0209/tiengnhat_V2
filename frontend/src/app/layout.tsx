import type { Metadata, Viewport } from "next";
import "./globals.css";
import "@designcodeio/threeui/style.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { SecurityGuard } from "@/components/SecurityGuard";
import { SakuraPetals } from "@/components/SakuraPetals";
import { KageBackground } from "@/components/KageBackground";

export const metadata: Metadata = {
  title: "Sensei Nihongo — Nền tảng học tiếng Nhật Chuyên sâu & Cá nhân hóa",
  description:
    "Học tiếng Nhật cùng Sensei: Lộ trình tinh gọn JLPT N5 - N2, phương pháp phản xạ từ vựng, Kanji bản chất, ngữ pháp ứng dụng và luyện đề thực chiến.",
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="h-full" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Onest:wght@300;400;500;600;700&family=Be+Vietnam+Pro:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Zen+Maru+Gothic:wght@400;500;700&family=Noto+Sans+JP:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const savedTheme = localStorage.getItem('sensei_theme') || localStorage.getItem('sensei-theme') || 'dark';
                document.documentElement.dataset.theme = savedTheme;
                document.documentElement.setAttribute('data-theme', savedTheme);
                if (savedTheme === 'light') {
                  document.documentElement.classList.remove('dark');
                  document.documentElement.classList.add('light');
                } else {
                  document.documentElement.classList.remove('light');
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}

              try {
                const origIframeDoc = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'contentDocument');
                if (origIframeDoc && origIframeDoc.configurable && origIframeDoc.get) {
                  const origIframeDocGet = origIframeDoc.get;
                  Object.defineProperty(HTMLIFrameElement.prototype, 'contentDocument', {
                    configurable: true,
                    enumerable: true,
                    get: function() {
                      try {
                        const doc = origIframeDocGet.call(this);
                        if (!doc || !doc.documentElement) {
                          return null;
                        }
                        return doc;
                      } catch (err) {
                        return null;
                      }
                    }
                  });
                }
              } catch (e) {}

              try {
                const origDesc = Object.getOwnPropertyDescriptor(Document.prototype, 'documentElement');
                if (origDesc && origDesc.configurable && origDesc.get) {
                  const origGet = origDesc.get;
                  Object.defineProperty(Document.prototype, 'documentElement', {
                    configurable: true,
                    enumerable: true,
                    get: function() {
                      const el = origGet.call(this);
                      return el || {
                        getAttribute: function() { return null; },
                        setAttribute: function() {},
                        removeAttribute: function() {},
                        classList: { add: function() {}, remove: function() {}, contains: function() { return false; } },
                        style: {}
                      };
                    }
                  });
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col antialiased selection:bg-[var(--ai)]/20 selection:text-[var(--ink)] relative bg-transparent">
        <KageBackground />
        <SecurityGuard />
        <SakuraPetals />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
