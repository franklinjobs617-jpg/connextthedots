"use client";

import { footerShare, sharePage } from "@/lib/resource-share";
import { Link, usePathname } from "@/i18n/routing";
import { sheetLanguageTarget } from "@/lib/original-sheets";

import { useLocale, useTranslations } from "next-intl";
import { collectionCopy, collectionHref, collectionLanguage, printableCollections } from "@/lib/printable-collections";
import { nameTracingLink } from "@/lib/tool-navigation";
import ChristmasNav from "./advent/ChristmasNav";
import { Shapes, Twitter, Linkedin, Facebook, Share2 } from "lucide-react";

export default function Footer() {
  const t = useTranslations("footer");
  const pricing = useTranslations("header");
  const locale = useLocale();
  const nameTracing = nameTracingLink(locale);
  const collections = collectionCopy(locale);
  const pathname = usePathname(); // 获取当前纯净路径（不含语言前缀）
  const pageToShare = sharePage(pathname, locale);

  return (
    <footer className="bg-brand-dark text-slate-400 py-16 text-sm border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6">
        {pathname === "/" && <ChristmasNav />}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 border-b border-slate-800 pb-12 mb-8">
          {/* 第一列: 信息与语言选择 */}
          <div>
            <div className="flex items-center gap-2 mb-4 text-white">
              <Shapes className="text-brand-blue w-6 h-6" />
              <span className="font-bold text-lg">Connectthedotsprintable</span>
            </div>
            <p className="leading-relaxed">{t("description")}</p>
            {/* 语言切换器 */}
            <div className="mt-6 flex items-center gap-3">
              <span className="text-white font-bold text-xs tracking-widest">
                {t("language")}:
              </span>
              <Link
                href={sheetLanguageTarget(pathname, "en")}
                locale="en"
                className="hover:text-white transition"
              >
                English
              </Link>
              <span className="text-slate-600">|</span>
              <Link
                href={sheetLanguageTarget(pathname, "es")}
                locale="es"
                className="hover:text-white transition"
              >
                Español
              </Link>
              <span className="text-slate-600">|</span>
              <Link
                href={sheetLanguageTarget(pathname, "de")}
                locale="de"
                className="hover:text-white transition"
              >
                Deutsch
              </Link>
            </div>
          </div>

          {/* 第二列: Printables 链接 */}
          <div>
            <div className="text-white font-bold mb-4 uppercase tracking-wider text-xs">
              {t("colPrintables")}
            </div>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="hover:text-white transition">
                  {t("home")}
                </Link>
              </li>
              <li>
                <Link
                  href="/connect-the-dots-1-to-10/"
                  className="hover:text-white transition"
                >
                  {t("dots1to10")}
                </Link>
              </li>
              {printableCollections.map(item => <li key={item.id}>
                <a href={collectionHref(item, locale)} hrefLang={collectionLanguage(item, locale)}
                  className="hover:text-white transition">
                  {collections[item.id]}{collectionLanguage(item, locale) === "en" && item.englishOnly && <span className="ml-1">({collections.english})</span>}
                </a>
              </li>)}
              <li>
                <a href={nameTracing.href} hrefLang={nameTracing.hrefLang} rel="noreferrer"
                  className="inline-flex min-h-11 items-center hover:text-white transition">
                  {nameTracing.label}
                </a>
              </li>
              <li>
                <Link
                  href="/how-to-make/"
                  className="hover:text-white transition"
                >
                  {t("howToMake")}
                </Link>
              </li>
              <li>
                <Link
                  href="/christmas-printables/"
                  className="hover:text-white transition"
                >
                  {t("christmas")}
                </Link>
              </li>
              <li>
                <Link
                  href="/connect-the-dots-coloring-pages/"
                  className="hover:text-white transition"
                >
                  {t("coloringPages")}
                </Link>
              </li>
            </ul>
          </div>

          {/* 第三列: 法律条款 */}
          <div>
            <div className="text-white font-bold mb-4 uppercase tracking-wider text-xs">
              {t("colLegal")}
            </div>
            <ul className="space-y-3">
              <li>
                <Link href="/privacy/" className="hover:text-white transition">
                  {t("privacy")}
                </Link>
              </li>
              <li>
                <Link href="/terms/" className="hover:text-white transition">
                  {t("terms")}
                </Link>
              </li>
              <li>
                <Link href="/dmca/" className="hover:text-white transition">
                  DMCA Policy
                </Link>
              </li>
              <li>
                <Link href="/pricing/" className="hover:text-white transition">
                  {pricing("pricing")}
                </Link>
              </li>
              <li>
                {" "}
                <Link
                  href="/popular-character-dot-to-dot-printable-worksheets/"
                  className="hover:text-white transition"
                >
                  {t("popularCharacter")}
                </Link>
              </li>
              <li>
                <Link
                  href="/free-animal-dot-to-dot-printables-pdf/"
                  className="hover:text-white transition"
                >
                  {t("animalPdf")}
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* 社交分享按钮区 */}
        <div
          className="flex flex-wrap justify-center gap-3 my-4"
          id="social-share-links"
        >
          <Link
            {...footerShare(pageToShare, "twitter", "https://twitter.com")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center text-white font-semibold px-4 py-2 rounded-md transition-opacity duration-200 hover:opacity-90 bg-[#1DA1F2]"
          >
            <Twitter className="w-5 h-5" />
            <span className="ml-2">Twitter</span>
          </Link>
          <Link
            {...footerShare(pageToShare, "linkedin", "https://www.linkedin.com")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center text-white font-semibold px-4 py-2 rounded-md transition-opacity duration-200 hover:opacity-90 bg-[#0A66C2]"
          >
            <Linkedin className="w-5 h-5" />
            <span className="ml-2">LinkedIn</span>
          </Link>
          <Link
            {...footerShare(pageToShare, "facebook", "https://www.facebook.com")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center text-white font-semibold px-4 py-2 rounded-md transition-opacity duration-200 hover:opacity-90 bg-[#1877F2]"
          >
            <Facebook className="w-5 h-5" />
            <span className="ml-2">Facebook</span>
          </Link>
          <Link
            {...footerShare(pageToShare, "reddit", "https://www.reddit.com")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center text-white font-semibold px-4 py-2 rounded-md transition-opacity duration-200 hover:opacity-90 bg-[#FF4500]"
          >
            <Share2 className="w-5 h-5" />
            <span className="ml-2">Reddit</span>
          </Link>
        </div>

        {/* 版权信息 */}
        <div className="text-center text-xs">
          <p>&copy; 2026 ConnectTheDotsPrintable.online. {t("rights")}</p>

          <p className="mt-2 opacity-50">{t("disclaimer")}</p>
        </div>
      </div>
    </footer>
  );
}
