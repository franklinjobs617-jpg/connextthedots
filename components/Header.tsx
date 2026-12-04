"use client";

import { useState, useRef, useEffect, useId } from "react";
import { Link, usePathname } from "@/i18n/routing";
import { sheetLanguageTarget } from "@/lib/original-sheets";
import Image from "next/image";
import ChristmasNav from "./advent/ChristmasNav";
import FreePrintablesMenu from "./FreePrintablesMenu";
import { collectionCopy } from "@/lib/printable-collections";
import { NAME_TRACING_HREF, nameTracingLink } from "@/lib/tool-navigation";
import { useTranslations, useLocale } from "next-intl";
import { useAuth } from "@/lib/auth-context";
import {
  Globe,
  Heart,
  Menu,
  X,
  LogOut,
  Loader2,
  Zap,
  Crown,
} from "lucide-react";
export default function Header() {
  const normalizePlan = (plan?: string) => (plan || "free").toLowerCase();
  const getPlanLabel = (plan?: string) => {
    const normalized = normalizePlan(plan);
    if (normalized === "creator_pro") return "CREATOR PRO";
    if (normalized === "hobbyist") return "HOBBYIST";
    if (normalized === "pro_master") return "PRO MASTER";
    if (normalized === "creator") return "CREATOR";
    if (normalized === "lifesaver") return "LIFE-SAVER";
    if (normalized === "premium") return "PREMIUM";
    return "FREE";
  };
  const isPaidPlan = (plan?: string) => normalizePlan(plan) !== "free";

  const LinkArr = [
    {
      labelKey: "home",
      href: "/",
    },
    {
      labelKey: "allPrintables",
      href: "/printable-connect-the-dots/",
    },
    {
      labelKey: "nameTracing",
      href: NAME_TRACING_HREF,
    },
    {
      labelKey: "pricing",
      href: "/pricing/",
    },
    {
      labelKey: "howToMake",
      href: "/how-to-make/",
    },
    {
      labelKey: "coloringPages",
      href: "/connect-the-dots-coloring-pages/",
    },
  ];
  const t = useTranslations("header");
  const locale = useLocale();
  const nameTracing = nameTracingLink(locale);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const mobileId = useId();
  const pathname = usePathname(); // 获取当前纯净路径（不含语言前缀）
  const { user, isLoggedIn, login, logout, isLoggingIn } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const toggleMenu = () => {
    setIsMobileMenuOpen(open => !open);
  };

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    // Keep the page in place (including touch browsers) while the drawer scrolls.
    const { scrollX, scrollY } = window;
    const body = document.body;
    const html = document.documentElement;
    const properties = ["position", "top", "left", "width", "overflow"];
    const previous = properties.map(property => ({
      property,
      value: body.style.getPropertyValue(property),
      priority: body.style.getPropertyPriority(property),
    }));
    const overflow = html.style.getPropertyValue("overflow");
    const overflowPriority = html.style.getPropertyPriority("overflow");
    html.style.setProperty("overflow", "hidden");
    Object.assign(body.style, {
      position: "fixed", top: `-${scrollY}px`, left: `-${scrollX}px`,
      width: "100%", overflow: "hidden",
    });

    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnHistory = () => setIsMobileMenuOpen(false);
    const closeOnDesktop = () => {
      if (desktop.matches) setIsMobileMenuOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    window.addEventListener("popstate", closeOnHistory);
    closeOnDesktop();
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      window.removeEventListener("popstate", closeOnHistory);
      previous.forEach(({ property, value, priority }) => {
        if (value) body.style.setProperty(property, value, priority);
        else body.style.removeProperty(property);
      });
      if (overflow) html.style.setProperty("overflow", overflow, overflowPriority);
      else html.style.removeProperty("overflow");
      window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const UserProfileUI = () => (
    <div className="relative" ref={profileMenuRef}>
      <button
        onClick={() => setShowProfileMenu(!showProfileMenu)}
        className="flex items-center gap-2 p-1 pl-2 pr-1 rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all"
      >
        <span className="text-xs font-bold text-slate-700 hidden sm:block">
          {user?.name}
        </span>
        <div className="w-8 h-8 rounded-full overflow-hidden border border-white ring-1 ring-slate-100 shadow-sm">
          {user?.picture ? (
            <Image
              src={user?.picture}
              alt="Avatar"
              className="w-full h-full object-cover"
              width={32}
              height={32}
            />
          ) : (
            <div className="w-full h-full bg-slate-200 flex items-center justify-center text-xs">
              U
            </div>
          )}
        </div>
      </button>

      {showProfileMenu && (
        <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-[60] flex flex-col transform origin-top-right transition-all animate-in fade-in scale-95 duration-200">
          {/* 1. 账户基本信息 */}
          <div className="px-4 py-3 border-b border-slate-50 bg-slate-50/50">
            <div className="font-bold text-slate-800 truncate">
              {user?.name}
            </div>
            <div className=" text-slate-500 truncate mt-0.5">{user?.email}</div>
          </div>

          {/* 2. 资产与订阅面板 */}
          <div className="px-4 py-3 border-b border-slate-50 space-y-3">
            {/* 会员等级 */}
            <div className="flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1.5 text-md">
                <Crown
                  size={14}
                  className={
                    isPaidPlan(user?.plan) ? "text-amber-500" : "text-slate-400"
                  }
                />
                Plan
              </span>
              {isPaidPlan(user?.plan) ? (
                <span className="font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-700 uppercase tracking-wider">
                  {getPlanLabel(user?.plan)}
                </span>
              ) : (
                <span className="font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 uppercase tracking-wider">
                  Free
                </span>
              )}
            </div>

            {/* 剩余积分 */}
            <div className="flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1.5 text-md">
                <Zap size={14} className="text-brand-blue" />
                Credits
              </span>
              <span className="text-sm font-bold text-brand-blue">
                {user?.credits || "0"}
              </span>
            </div>

            {/* 促单升级按钮 (仅对免费用户显示) */}
            {!isPaidPlan(user?.plan) && (
              <div className="pt-2">
                <Link
                  href="/pricing/"
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center justify-center w-full py-2 bg-gradient-to-r from-brand-blue to-indigo-600 text-white  font-bold rounded-lg hover:shadow-md hover:scale-[1.02] transition-all"
                >
                  Upgrade to Premium
                </Link>
              </div>
            )}
          </div>

          {/* 3. 退出登录 */}
          <button
            onClick={() => {
              logout();
              setShowProfileMenu(false);
            }}
            className="w-full flex items-center gap-2 px-4 py-4 text-md font-medium text-red-500 hover:bg-red-50 transition-colors text-left"
          >
            <LogOut size={16} />
            <span>{t("signOut")}</span>
          </button>
        </div>
      )}
    </div>
  );

  const LanguageDropdown = ({ className = "" }: { className?: string }) => {
    // 1. 增加一个状态控制显示
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const langTrigger = useRef<HTMLButtonElement>(null);
    const langId = useId();

    // 2. 点击外部自动关闭（可选但推荐）
    useEffect(() => {
      const handleClickOutside = (e: MouseEvent) => {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(e.target as Node)
        ) {
          setIsOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
      <div className={`relative ${className}`} ref={dropdownRef}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false); }}
        onKeyDown={event => { if (event.key === "Escape" && isOpen) { event.preventDefault(); event.stopPropagation(); setIsOpen(false); langTrigger.current?.focus(); } }}>
        {/* 改为 button 并绑定 onClick */}
        <button
          ref={langTrigger}
          aria-expanded={isOpen}
          aria-controls={langId}
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
        >
          <Globe className="w-4 h-4" />
          <span className="text-sm">{t("langName")}</span>
        </button>

        {/* 根据状态显示，而不是 group-hover */}
        {isOpen && (
          <div id={langId} className="absolute right-0 top-full pt-2 w-[140px] z-[70]">
            <div className="bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden flex flex-col">
              <Link
                href={sheetLanguageTarget(pathname, "en")}
                locale="en"
                onClick={() => setIsOpen(false)}
                className="block px-4 py-2.5 text-sm text-slate-600 hover:bg-indigo-50 no-underline"
              >
                English (EN)
              </Link>
              <Link
                href={sheetLanguageTarget(pathname, "es")}
                locale="es"
                onClick={() => setIsOpen(false)}
                className="block px-4 py-2.5 text-sm text-slate-600 hover:bg-indigo-50 no-underline"
              >
                Español (ES)
              </Link>
              <Link
                href={sheetLanguageTarget(pathname, "de")}
                locale="de"
                onClick={() => setIsOpen(false)}
                className="block px-4 py-2.5 text-sm text-slate-600 hover:bg-indigo-50 no-underline"
              >
                Deutsch (DE)
              </Link>
              <Link
                href={sheetLanguageTarget(pathname, "pt")}
                locale="pt"
                onClick={() => setIsOpen(false)}
                className="block px-4 py-2.5 text-sm text-slate-600 hover:bg-indigo-50 no-underline"
              >
                Português (PT)
              </Link>
              <Link
                href={sheetLanguageTarget(pathname, "fr")}
                locale="fr"
                onClick={() => setIsOpen(false)}
                className="block px-4 py-2.5 text-sm text-slate-600 hover:bg-indigo-50 no-underline"
              >
                Français (FR)
              </Link>
              <Link
                href={sheetLanguageTarget(pathname, "it")}
                locale="it"
                onClick={() => setIsOpen(false)}
                className="block px-4 py-2.5 text-sm text-slate-600 hover:bg-indigo-50 no-underline"
              >
                Italiano (IT)
              </Link>
              <Link
                href={sheetLanguageTarget(pathname, "nl")}
                locale="nl"
                onClick={() => setIsOpen(false)}
                className="block px-4 py-2.5 text-sm text-slate-600 hover:bg-indigo-50 no-underline"
              >
                Nederlands (NL)
              </Link>
            </div>
          </div>
        )}
      </div>
    );
  };
  return (
    <header className="relative w-full min-h-[77px] lg:min-h-0" onClick={event => {
      if ((event.target as Element).closest("a")) setIsMobileMenuOpen(false);
    }} onKeyDown={event => {
      if (!isMobileMenuOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setIsMobileMenuOpen(false);
        mobileTrigger.current?.focus({ preventScroll: true });
      }
      if (event.key === "Tab") {
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex="0"]'
        )).filter(element => element.getClientRects().length > 0);
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first?.focus();
        }
      }
    }}>
      <nav className={`w-full h-[77px] lg:h-auto py-4 px-4 sm:px-6 md:px-12 flex justify-between items-center z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 transition-all duration-300 ${isMobileMenuOpen ? "fixed inset-x-0 top-0" : "sticky top-0"}`}>
        <Link href="/" className="min-w-0 flex-1 lg:flex-none flex items-center gap-2 group no-underline">
          <div className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center text-brand-blue bg-indigo-50 group-hover:bg-indigo-100 transition-colors">
            <Image src="/logo.png" width={24} height={24} alt={t("logoAlt")} />
          </div>
          <span className="truncate font-bold text-xl tracking-tight text-brand-text">
            {t("logo")}
          </span>
        </Link>

        <div className="lg:hidden shrink-0 mx-2 flex items-center gap-3">
          <LanguageDropdown />
        </div>

        <button
          ref={mobileTrigger}
          aria-label={collectionCopy(locale).menu}
          aria-expanded={isMobileMenuOpen}
          aria-controls={mobileId}
          onClick={toggleMenu}
          className="lg:hidden shrink-0 w-11 h-11 inline-flex items-center justify-center text-slate-600 hover:text-brand-blue rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors"
        >
          {isMobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>

        <div className="hidden lg:flex min-w-0 flex-1 flex-wrap justify-end items-center gap-x-4 gap-y-2 pl-4 text-sm font-medium text-slate-600 xl:gap-x-6 [&>*]:shrink-0">
          {LinkArr.map((item) => item.labelKey === "allPrintables" ? (
            <FreePrintablesMenu key={item.href} locale={locale} />
          ) : item.labelKey === "nameTracing" ? (
            <a key={item.href} href={nameTracing.href} hrefLang={nameTracing.hrefLang} rel="noreferrer"
              className="inline-flex min-h-11 items-center whitespace-nowrap hover:text-brand-blue transition-colors no-underline">
              {nameTracing.label}
            </a>
          ) : (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap hover:text-brand-blue transition-colors no-underline"
            >
              {t(item.labelKey)}
            </Link>
          ))}
          {pathname === "/" && <ChristmasNav placement="header" />}
          <LanguageDropdown />

          {isLoggedIn ? (
            <div className="flex items-center gap-3 ml-2">
              <UserProfileUI />
            </div>
          ) : (
            <button
              onClick={login}
              disabled={isLoggingIn}
              className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold px-5 py-2 rounded-full transition-all active:scale-95 ml-2"
            >
              {isLoggingIn ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                t("login")
              )}
            </button>
          )}
        </div>
      </nav>
      {pathname === "/" && (locale === "en" || locale === "es") && <div className="flex justify-end border-b border-emerald-900/15 bg-emerald-50 px-4 py-1.5 lg:hidden"><ChristmasNav placement="header" /></div>}

      {isMobileMenuOpen && (
        <div id={mobileId} className="lg:hidden bg-white border-b border-gray-100 p-4 fixed top-[77px] left-0 w-full z-40 shadow-lg max-h-[calc(100dvh-77px)] overflow-y-auto overscroll-contain animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col space-y-4 font-medium text-slate-600">
            {LinkArr.map((item) => item.labelKey === "allPrintables" ? (
              <FreePrintablesMenu key={item.href} locale={locale} mobile onNavigate={() => setIsMobileMenuOpen(false)} />
            ) : item.labelKey === "nameTracing" ? (
              <a key={item.href} href={nameTracing.href} hrefLang={nameTracing.hrefLang} rel="noreferrer"
                className="flex min-h-11 items-center py-2 hover:text-brand-blue no-underline"
                onClick={() => setIsMobileMenuOpen(false)}>
                {nameTracing.label}
              </a>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-brand-blue no-underline"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t(item.labelKey)}
              </Link>
            ))}
            {isLoggedIn && (
              <div className="flex items-center gap-3 pb-4 border-b border-slate-50">
                <Image
                  src={user?.picture || ""}
                  alt="Avatar"
                  className="w-10 h-10 rounded-full"
                  width={40}
                  height={40}
                />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-900">
                    {user?.name}
                  </span>
                  <span className="text-xs text-slate-500">{user?.email}</span>
                </div>
              </div>
            )}
            <div className="flex flex-col gap-3 pt-2">
              {isLoggedIn ? (
                <button
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 px-4 py-2 text-red-500 font-bold"
                >
                  <LogOut size={18} />
                  <span>{t("signOut")}</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    login();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-center"
                >
                  {isLoggingIn ? (
                    <Loader2 size={18} className="animate-spin mx-auto" />
                  ) : (
                    t("login")
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
