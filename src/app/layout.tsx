import type { Metadata } from "next"
import {
  Cormorant_Garamond,
  IBM_Plex_Sans_Arabic,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google"
import { cookies, headers } from "next/headers"
import { getServerSession } from "next-auth"
import "./globals.css"
import { authOptions } from "@/lib/authOptions"
import Navbar from "@/components/common/navbar"
import Footer from "@/components/common/footer"
import { ScrollToTopButton } from "@/components/ui/scrolltotop"
import { Toaster } from "@/components/ui/sonner"
import AuthProvider from "@/provider/auth-provider"
import CartContextProvider from "@/provider/cart-provider"
import WishlistContextProvider from "@/provider/wishlist-provider"
import { ThemeProvider } from "@/provider/theme-provider"
import { LanguageProvider } from "@/provider/language-provider"
import { CartDrawer } from "@/components/cart/CartDrawer"
import { SeasonalSnow } from "@/components/motion/SeasonalSnow"
import { DEVELOPER_CONFIG } from "@/config/developer"
import { SEASONAL_EFFECTS } from "@/config/seasonal"
import { getAllowedAppOrigin } from "@/lib/env"
import { getAlternateUrls } from "@/i18n/config"
import { getServerTranslations } from "@/i18n/server"

const cormorant = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
})

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
})

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
})

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict, pathname } = await getServerTranslations()
  const origin = getAllowedAppOrigin(await headers())
  const localizedPath =
    locale === "ar" ? (pathname === "/" ? "/ar" : `/ar${pathname}`) : pathname
  const alternates = getAlternateUrls(localizedPath, origin)

  return {
    metadataBase: new URL(origin),
    title: {
      default: dict.seo.defaultTitle,
      template: dict.seo.titleTemplate,
    },
    description: dict.seo.description,
    authors: [
      {
        name: DEVELOPER_CONFIG.brandName,
        url: DEVELOPER_CONFIG.portfolioUrl,
      },
    ],
    alternates: {
      canonical: alternates.canonical,
      languages: {
        en: alternates.en,
        "ar-EG": alternates.ar,
        "x-default": alternates.xDefault,
      },
    },
    icons: {
      icon: "/favicon.svg",
      shortcut: "/favicon.svg",
      apple: "/favicon.svg",
    },
    openGraph: {
      title: dict.seo.defaultTitle,
      description: dict.seo.ogDescription,
      type: "website",
      locale: locale === "ar" ? "ar_EG" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_EG"],
    },
  }
}

const THEME_COOKIE_NAME = "nexora_theme"
const THEME_PREPAINT_SCRIPT = `(function(){try{var t=localStorage.getItem("theme")||"light";var r=t==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):(t==="dark"||t==="light"?t:"light");var d=document.documentElement;d.classList.remove("light","dark");d.classList.add(r);d.style.colorScheme=r;document.cookie="${THEME_COOKIE_NAME}="+r+"; path=/; max-age=31536000; samesite=lax";}catch(e){}})();`

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const [{ locale, dir }, rawSession, cookieStore] = await Promise.all([
    getServerTranslations(),
    getServerSession(authOptions).catch(() => null),
    cookies(),
  ])
  const initialSession =
    rawSession?.user && !rawSession.isExpired ? rawSession : null
  const themeCookie = cookieStore.get(THEME_COOKIE_NAME)?.value
  const initialTheme =
    themeCookie === "dark" || themeCookie === "light" ? themeCookie : undefined

  return (
    <html
      lang={locale}
      dir={dir}
      className={initialTheme}
      style={initialTheme ? { colorScheme: initialTheme } : undefined}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: THEME_PREPAINT_SCRIPT }}
        />
      </head>
      <body
        className={`${cormorant.variable} ${jakarta.variable} ${jetbrainsMono.variable} ${ibmPlexArabic.variable} antialiased min-h-screen bg-background text-foreground flex flex-col`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider session={initialSession}>
            <LanguageProvider initialLocale={locale}>
              <WishlistContextProvider>
                <CartContextProvider>
                  <Navbar />
                  <CartDrawer />
                  {SEASONAL_EFFECTS.snow && <SeasonalSnow />}
                  <ScrollToTopButton />
                  <div className="pt-[68px] sm:pt-[76px] flex-1">{children}</div>
                  <Toaster dir={dir} />
                  <Footer />
                </CartContextProvider>
              </WishlistContextProvider>
            </LanguageProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
