import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ArrowRight,
  Menu,
  X,
  User,
  ShieldCheck,
  LogOut,
  Globe,
  Calculator,
  FileSearch,
  Store,
  Sprout,
  Landmark,
  Users,
} from 'lucide-react';
import { AuthUser, LanguageMode } from '../types';
import {
  IMG_AGRI_SOLAR,
  IMG_IT_STARTUP,
  IMG_SHOP_BAKERY,
  IMG_SHOP_GROCERY,
  IMG_TRACTOR_HARVEST,
  IMG_WOMEN_ECOM,
} from '../data/schemes';
import { SiteLogoMark } from './BrandMarks';

interface HeaderProps {
  lang: LanguageMode;
  onToggleLang: () => void;
  user: AuthUser | null;
  onOpenAuth: (mode?: 'login' | 'admin') => void;
  onOpenAdmin: () => void;
  onLogout: () => void;
  onApplyNow: () => void;
}

type MenuKey = 'apply' | 'business' | 'agriculture' | 'guidelines';

interface DropdownCard {
  title: string;
  image: string;
  action: () => void;
}

interface DropdownLink {
  label: string;
  icon: typeof Store;
  action: () => void;
  primary?: boolean;
}

export function Header({
  lang,
  onToggleLang,
  user,
  onOpenAuth,
  onOpenAdmin,
  onLogout,
  onApplyNow,
}: HeaderProps) {
  const [activeMenu, setActiveMenu] = useState<MenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<MenuKey | null>('apply');
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMenu(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const jumpTo = (id: string) => {
    setActiveMenu(null);
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openMenu = (key: MenuKey) => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setActiveMenu(key);
  };

  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setActiveMenu(null);
    }, 150);
  };

  const toggleMobileSection = (key: MenuKey) => {
    setMobileExpanded((prev) => (prev === key ? null : key));
  };

  const menus: Record<
    MenuKey,
    { label: string; cards: DropdownCard[]; links: DropdownLink[] }
  > = {
    apply: {
      label: lang === 'ur' ? 'ابھی درخواست دیں' : 'Apply Now',
      cards: [
        {
          title: 'Youth Business Portal',
          image: IMG_IT_STARTUP,
          action: () => {
            setActiveMenu(null);
            setMobileOpen(false);
            onApplyNow();
          },
        },
        {
          title: 'Shopkeeper & Retail Track',
          image: IMG_SHOP_GROCERY,
          action: () => jumpTo('shopkeepers'),
        },
      ],
      links: [
        {
          label: 'Check eligibility tiers',
          icon: Landmark,
          action: () => jumpTo('guidelines'),
        },
        {
          label: 'Loan installment calculator',
          icon: Calculator,
          action: () => jumpTo('calculator'),
        },
        {
          label: 'Track application status',
          icon: FileSearch,
          action: () => jumpTo('tracker'),
        },
        {
          label: 'Apply Now on Portal',
          icon: ArrowRight,
          primary: true,
          action: () => {
            setActiveMenu(null);
            setMobileOpen(false);
            onApplyNow();
          },
        },
      ],
    },
    business: {
      label: lang === 'ur' ? 'کاروبار و اسٹارٹ اپ' : 'Business & SME',
      cards: [
        {
          title: 'Bakery & Small Cafés',
          image: IMG_SHOP_BAKERY,
          action: () => jumpTo('shopkeepers'),
        },
        {
          title: 'Women E-Commerce Loans',
          image: IMG_WOMEN_ECOM,
          action: () => jumpTo('schemes'),
        },
      ],
      links: [
        { label: 'Shopkeeper financing', icon: Store, action: () => jumpTo('shopkeepers') },
        { label: 'Browse all schemes', icon: Landmark, action: () => jumpTo('schemes') },
        { label: 'Monthly installment planner', icon: Calculator, action: () => jumpTo('calculator') },
        {
          label: 'Start application',
          icon: ArrowRight,
          primary: true,
          action: () => {
            setActiveMenu(null);
            setMobileOpen(false);
            onApplyNow();
          },
        },
      ],
    },
    agriculture: {
      label: lang === 'ur' ? 'زرعی قرضے' : 'Agriculture',
      cards: [
        {
          title: 'Solar Tube-Well Finance',
          image: IMG_AGRI_SOLAR,
          action: () => jumpTo('schemes'),
        },
        {
          title: 'Tractors & Mechanization',
          image: IMG_TRACTOR_HARVEST,
          action: () => jumpTo('schemes'),
        },
      ],
      links: [
        { label: 'Explore agricultural schemes', icon: Sprout, action: () => jumpTo('schemes') },
        { label: 'Harvest repayment calculator', icon: Calculator, action: () => jumpTo('calculator') },
        { label: 'Dairy & livestock plans', icon: Landmark, action: () => jumpTo('schemes') },
        {
          label: 'Apply for farm loan',
          icon: ArrowRight,
          primary: true,
          action: () => {
            setActiveMenu(null);
            setMobileOpen(false);
            onApplyNow();
          },
        },
      ],
    },
    guidelines: {
      label: lang === 'ur' ? 'رہنمائی' : 'Guidelines',
      cards: [
        {
          title: 'National Leadership Oversight',
          image: IMG_IT_STARTUP,
          action: () => jumpTo('leadership'),
        },
        {
          title: 'Track Application Progress',
          image: IMG_SHOP_GROCERY,
          action: () => jumpTo('tracker'),
        },
      ],
      links: [
        { label: 'Official 3-tier criteria', icon: Landmark, action: () => jumpTo('guidelines') },
        { label: 'Leadership & oversight', icon: Users, action: () => jumpTo('leadership') },
        { label: 'Application tracking', icon: FileSearch, action: () => jumpTo('tracker') },
        {
          label: user?.role === 'admin' ? 'Open Admin Console' : 'Admin Access',
          icon: ShieldCheck,
          primary: true,
          action: () => {
            setActiveMenu(null);
            setMobileOpen(false);
            if (user?.role === 'admin') onOpenAdmin();
            else onOpenAuth('admin');
          },
        },
      ],
    },
  };

  return (
    <header
      className="sticky top-0 z-50"
      onMouseLeave={scheduleClose}
    >
      {/* Main Seamless Navigation Bar (always pinned at top with hover mega-dropdowns) */}
      <div className="relative bg-[#FAF8F2]/96 backdrop-blur-md border-b border-[#DFD6C7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2.5 sm:gap-3 lg:gap-6">
          {/* Left: Shield Emblem + Bold Emerald & Gold Wordmark */}
          <a
            href="#top"
            aria-label="Digital Business Hub and Agriculture Finance Scheme — Home"
            className="inline-flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01411C] rounded-xl"
          >
            <SiteLogoMark className="w-10 h-10 sm:w-11 sm:h-11 lg:w-12 lg:h-12 shrink-0 drop-shadow-[0_2px_6px_rgba(1,61,28,0.18)]" />
            <div className="leading-[1.06] text-left">
              <p className="text-[12px] lg:text-[13.5px] font-extrabold tracking-[0.02em] text-[#013D1C] uppercase">
                Digital
                <br />
                Business Hub
              </p>
              <p className="hidden sm:block text-[8px] lg:text-[9px] font-semibold tracking-[0.05em] text-[#A8823A] uppercase mt-0.5 whitespace-nowrap">
                &amp; Agriculture Finance Scheme
              </p>
            </div>
          </a>

          {/* Center: 4 Always-Visible Hover/Click Mega-Dropdown Items (md+ inline!) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-4 lg:gap-7 xl:gap-9 text-[13.5px] lg:text-[14.5px] font-medium text-[#1D1F22]"
          >
            {(Object.keys(menus) as MenuKey[]).map((key) => {
              const isOpen = activeMenu === key;
              return (
                <button
                  key={key}
                  type="button"
                  onMouseEnter={() => openMenu(key)}
                  onFocus={() => openMenu(key)}
                  onClick={() => (isOpen ? setActiveMenu(null) : openMenu(key))}
                  aria-expanded={isOpen}
                  className={`inline-flex items-center gap-1 py-2.5 border-b-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isOpen
                      ? 'border-[#01411C] text-[#013D1C]'
                      : 'border-transparent text-[#3D4047] hover:text-[#013D1C] hover:border-[#C5A059]'
                  }`}
                >
                  <span>{menus[key].label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#01411C]' : ''
                    }`}
                    strokeWidth={1.8}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right: Language Toggle & Circular Account Control */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Toggle language"
              title="Switch English / Urdu"
              className="inline-flex items-center gap-1 sm:gap-1.5 h-10 px-2.5 sm:px-3.5 rounded-full border border-[#CFC7BA] hover:border-[#01411C] text-[12px] sm:text-[12.5px] font-medium text-[#013D1C] bg-white/70 hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
              <span className={lang === 'en' ? 'urdu-font leading-none -mt-1' : ''}>
                {lang === 'en' ? 'اردو' : 'EN'}
              </span>
            </button>
            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                {user.role === 'admin' ? (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-[#1D1F22] bg-[#1D1F22] text-white text-[13px] font-medium hover:bg-[#000000] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => jumpTo('tracker')}
                    className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full border border-[#CFC7BA] bg-white/70 text-[#1D1F22] text-[13px] font-medium hover:border-[#1D1F22] transition-colors whitespace-nowrap max-w-[140px] cursor-pointer"
                  >
                    <User className="w-4 h-4 shrink-0" />
                    <span className="truncate">{user.fullName.split(' ')[0]}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#CFC7BA] hover:border-[#1D1F22] text-[#1D1F22] transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                aria-label="Sign in or Admin access"
                title="Sign in / Admin"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#CFC7BA] hover:border-[#1D1F22] text-[#1D1F22] bg-white/50 hover:bg-white transition-colors cursor-pointer"
              >
                <User className="w-4 h-4" strokeWidth={1.6} />
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#CFC7BA] text-[#1D1F22] cursor-pointer"
              aria-label="Toggle mobile menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Full-Width Hover/Click Mega-Dropdown Panel (visible on md+ and drops cleanly over lower strips!) */}
        {activeMenu && (
          <div
            onMouseEnter={() => openMenu(activeMenu)}
            onMouseLeave={scheduleClose}
            className="hidden md:block absolute inset-x-0 top-full z-50 bg-[#FAF8F2] border-b border-[#DFD6C7] rounded-b-[32px] shadow-[0_26px_64px_rgba(1,44,20,0.2)] mega-dropdown-enter"
          >
            <div className="max-w-5xl mx-auto px-6 py-8 lg:py-10 grid grid-cols-12 gap-6 lg:gap-8 items-center">
              <div className="col-span-8 grid grid-cols-2 gap-6">
                {menus[activeMenu].cards.map((card) => (
                  <button
                    key={card.title}
                    type="button"
                    onClick={card.action}
                    className="group relative aspect-[16/11] rounded-3xl overflow-hidden text-left bg-[#E8E1D7] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1F22]"
                  >
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                      <span className="font-sans text-[19px] font-medium text-white tracking-tight leading-snug">
                        {card.title}
                      </span>
                      <span className="w-10 h-10 rounded-full bg-white text-[#1D1F22] inline-flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5">
                        <ArrowRight className="w-4 h-4" strokeWidth={1.9} />
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="col-span-4 space-y-4 pl-2">
                {menus[activeMenu].links.map((link) => {
                  const Icon = link.icon;
                  return (
                    <button
                      key={link.label}
                      type="button"
                      onClick={link.action}
                      className="w-full flex items-center gap-3.5 text-left group cursor-pointer"
                    >
                      <span
                        className={`w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 transition-colors ${
                          link.primary
                            ? 'bg-[#2563EB] text-white group-hover:bg-[#1D4ED8]'
                            : 'bg-[#E9E3D9] text-[#1D1F22] group-hover:bg-[#DED5C7]'
                        }`}
                      >
                        <Icon className="w-4 h-4" strokeWidth={1.9} />
                      </span>
                      <span
                        className={`text-[15px] font-medium transition-colors ${
                          link.primary
                            ? 'text-[#1D1F22] group-hover:text-[#2563EB]'
                            : 'text-[#3D4047] group-hover:text-[#1D1F22]'
                        }`}
                      >
                        {link.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Downward-Expanding Mega-Dropdown Drawer (matching desktop luxury dropdowns) */}
      {mobileOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 top-16 sm:top-20 z-40 bg-[#15171A]/35 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="md:hidden relative z-50 bg-[#FAF8F2] border-b border-[#DFD6C7] rounded-b-[28px] shadow-[0_24px_60px_rgba(1,44,20,0.22)] max-h-[calc(100vh-4.25rem)] overflow-y-auto overscroll-contain safe-pb mobile-dropdown-enter">
            <div className="px-4 pt-3 pb-4 divide-y divide-[#E5DDD0]">
              {(Object.keys(menus) as MenuKey[]).map((key) => {
                const section = menus[key];
                const isExpanded = mobileExpanded === key;
                return (
                  <div key={key} className="py-1.5">
                    <button
                      type="button"
                      onClick={() => toggleMobileSection(key)}
                      aria-expanded={isExpanded}
                      className={`w-full min-h-[48px] flex items-center justify-between px-2 py-2.5 text-left rounded-xl transition-colors cursor-pointer ${
                        isExpanded
                          ? 'text-[#013D1C] bg-[#EFE9DD]/70'
                          : 'text-[#1D1F22] hover:bg-[#EFE9DD]/45'
                      }`}
                    >
                      <span className="text-[16px] font-semibold tracking-tight">
                        {section.label}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#52565E] transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-[#01411C]' : ''
                        }`}
                        strokeWidth={1.9}
                      />
                    </button>

                    {isExpanded && (
                      <div className="pt-2.5 pb-3 px-1 space-y-3.5 mobile-dropdown-enter">
                        {/* Visual thumbnail cards */}
                        <div className="grid grid-cols-2 gap-2.5">
                          {section.cards.map((card) => (
                            <button
                              key={card.title}
                              type="button"
                              onClick={card.action}
                              className="group relative aspect-[16/11] rounded-2xl overflow-hidden text-left bg-[#E8E1D7] cursor-pointer active:scale-[0.98] transition-transform"
                            >
                              <img
                                src={card.image}
                                alt={card.title}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/72 via-black/20 to-transparent" />
                              <div className="absolute inset-x-0 bottom-0 p-2.5 flex items-end justify-between gap-1.5">
                                <span className="text-[12.5px] font-semibold text-white leading-tight line-clamp-2">
                                  {card.title}
                                </span>
                                <span className="w-6 h-6 rounded-full bg-white text-[#1D1F22] inline-flex items-center justify-center shrink-0">
                                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>

                        {/* Action links with circular icons */}
                        <div className="space-y-1.5">
                          {section.links.map((link) => {
                            const Icon = link.icon;
                            return (
                              <button
                                key={link.label}
                                type="button"
                                onClick={link.action}
                                className="w-full min-h-[44px] flex items-center gap-3 px-2 py-2 rounded-xl text-left hover:bg-[#EFE9DD]/60 active:bg-[#E5DDD0] transition-colors cursor-pointer"
                              >
                                <span
                                  className={`w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 ${
                                    link.primary
                                      ? 'bg-[#2563EB] text-white'
                                      : 'bg-[#E9E3D9] text-[#013D1C]'
                                  }`}
                                >
                                  <Icon className="w-4 h-4" strokeWidth={1.9} />
                                </span>
                                <span
                                  className={`text-[14.5px] font-medium ${
                                    link.primary ? 'text-[#013D1C] font-semibold' : 'text-[#2D3036]'
                                  }`}
                                >
                                  {link.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="px-4 pt-1 pb-2 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onApplyNow();
                }}
                className="w-full h-12 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.99] text-white text-[15px] font-semibold shadow-[0_8px_20px_rgba(37,99,235,0.28)] cursor-pointer transition-all"
              >
                {lang === 'ur' ? 'ابھی درخواست دیں' : 'Apply Now'}
              </button>

              <div className="flex gap-2">
                {user ? (
                  <>
                    {user.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          onOpenAdmin();
                        }}
                        className="flex-1 h-11 rounded-full bg-[#013D1C] text-white text-[13.5px] font-medium cursor-pointer"
                      >
                        Admin Panel
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onLogout();
                      }}
                      className="flex-1 h-11 rounded-full border border-[#CFC7BA] bg-white text-[#1D1F22] text-[13.5px] font-medium cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenAuth('login');
                      }}
                      className="flex-1 h-11 rounded-full border border-[#CFC7BA] bg-white text-[#1D1F22] text-[13.5px] font-medium cursor-pointer"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenAuth('admin');
                      }}
                      className="flex-1 h-11 rounded-full bg-[#013D1C] text-white text-[13.5px] font-medium cursor-pointer"
                    >
                      Admin
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
