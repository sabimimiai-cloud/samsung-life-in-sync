import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Compass,
  FileCheck2,
  HelpCircle,
  Home,
  Laptop,
  Search,
  Settings,
  User,
  X,
} from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';
import { AppRoute, JourneyId } from '../types';
import {
  EXAMPLE_NATURAL_QUERIES,
  GlobalSearchItem,
  runGlobalNaturalSearch,
} from '../utils/searchEngine';

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  group: GlobalSearchItem['group'];
  onSelect: () => void;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    route,
    setRoute,
    devices,
    blueprints,
    profile,
    notifications,
    markNotificationRead,
    startBuilderForJourney,
    setSelectedFeatureId,
    setActiveBlueprintId,
  } = useEcosystem();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const displayName = profile.displayName.trim() || 'Guest Explorer';

  const searchResults: SearchResult[] = useMemo(() => {
    const items = runGlobalNaturalSearch(searchQuery, blueprints);
    return items.map((item) => ({
      id: item.id,
      title: item.title,
      subtitle: item.subtitle,
      group: item.group,
      onSelect: () => {
        if (item.targetType === 'feature') {
          setSelectedFeatureId(item.targetId);
          setRoute('explore');
        } else if (item.targetType === 'blueprint') {
          setActiveBlueprintId(item.targetId);
          setRoute('blueprints');
        } else if (item.targetType === 'journey') {
          startBuilderForJourney(item.targetId as JourneyId);
        } else {
          setRoute('devices');
        }
      },
    }));
  }, [searchQuery, blueprints, setActiveBlueprintId, setRoute, setSelectedFeatureId, startBuilderForJourney]);

  const navItems: { id: AppRoute; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', shortLabel: 'Explore', icon: Compass },
    { id: 'devices', label: 'My Devices', shortLabel: 'Devices', icon: Laptop },
    { id: 'blueprints', label: 'Blueprints', shortLabel: 'Blueprints', icon: FileCheck2 },
    { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User },
  ];

  const handleSelectResult = (item: SearchResult) => {
    item.onSelect();
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-[#080A0D] text-white flex flex-col lg:flex-row">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[236px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#0E1117] border-r border-white/8 px-4 py-6 justify-between">
        <div className="space-y-8">
          <button
            type="button"
            onClick={() => setRoute('home')}
            className="text-left px-3 py-1 block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F63E8] rounded-lg"
          >
            <span className="font-display text-sm font-semibold tracking-[0.2em] text-white block whitespace-nowrap">
              SAMSUNG
            </span>
            <span className="text-xs tracking-[0.14em] text-[#AEB5C0] block mt-0.5 whitespace-nowrap">
              LIFE, IN SYNC.
            </span>
          </button>

          <nav aria-label="Primary navigation" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                route === item.id || (route === 'builder' && item.id === 'blueprints');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRoute(item.id)}
                  className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#3F63E8]/15 text-white'
                      : 'text-[#AEB5C0] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#3F63E8]' : 'text-[#AEB5C0]'
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.id === 'devices' && devices.length > 0 && (
                    <span className="ml-auto text-xs font-mono-tabular text-[#AEB5C0]">
                      {devices.length}
                    </span>
                  )}
                  {item.id === 'blueprints' && blueprints.length > 0 && (
                    <span className="ml-auto text-xs font-mono-tabular text-[#AEB5C0]">
                      {blueprints.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-white/8">
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="w-full min-h-[40px] flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-[#AEB5C0] hover:text-white hover:bg-white/5 transition-colors"
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span>Help & How It Works</span>
          </button>
          <button
            type="button"
            onClick={() => setRoute('profile')}
            className="w-full min-h-[40px] flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-[#AEB5C0] hover:text-white hover:bg-white/5 transition-colors"
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span>Preferences</span>
          </button>
          <p className="px-3 pt-2 text-xs leading-relaxed text-[#AEB5C0]/70">
            Independent concept · Not affiliated with Samsung.
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Compact Top Header (<=56px height) */}
        <header className="sticky top-0 z-30 h-12 md:h-14 bg-[#080A0D]/90 backdrop-blur-md border-b border-white/8 px-4 md:px-8 flex items-center justify-between gap-4">
          {/* Mobile & Tablet Brand Title */}
          <div className="flex items-center gap-6 lg:hidden min-w-0">
            <button
              type="button"
              onClick={() => setRoute('home')}
              className="font-display text-sm font-semibold tracking-[0.18em] text-white whitespace-nowrap shrink-0"
            >
              LIFE, IN SYNC.
            </button>
            {/* Tablet inline compact nav */}
            <nav className="hidden md:flex lg:hidden items-center gap-4 text-xs font-medium">
              {navItems.map((item) => {
                const isActive = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRoute(item.id)}
                    className={`py-1.5 whitespace-nowrap shrink-0 transition-colors ${
                      isActive ? 'text-white border-b-2 border-[#3F63E8]' : 'text-[#AEB5C0] hover:text-white'
                    }`}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Desktop Search Bar */}
          <div ref={searchRef} className="hidden md:block relative flex-1 max-w-md">
            <div className="relative">
              <Search className="w-4 h-4 text-[#AEB5C0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Ask a question or search a feature..."
                aria-label="Search features, routines, and saved blueprints"
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#171B22] border border-white/10 text-xs text-white placeholder-[#AEB5C0]/70 focus:outline-none focus:border-[#3F63E8]"
              />
            </div>

            {searchOpen && (
              <div className="absolute left-0 right-0 mt-2 bg-[#171B22] border border-white/12 rounded-xl shadow-2xl overflow-hidden z-50 max-h-[420px] overflow-y-auto">
                {searchQuery.trim().length === 0 ? (
                  <div className="p-4 space-y-2.5">
                    <p className="text-xs font-medium text-[#AEB5C0]">
                      Try asking a question:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {EXAMPLE_NATURAL_QUERIES.map((ex) => (
                        <button
                          key={ex}
                          type="button"
                          onClick={() => setSearchQuery(ex)}
                          className="text-left px-2.5 py-1.5 rounded-lg bg-[#202630] hover:bg-[#2A3240] text-xs text-white transition-colors"
                        >
                          {ex}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="p-5 space-y-3 text-center">
                    <p className="text-sm font-medium text-white">Nothing matched that search</p>
                    <p className="text-xs text-[#AEB5C0]">
                      Try asking in everyday words or search for Quick Share, Second Screen, Buds, or SmartThings.
                    </p>
                    <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                      {EXAMPLE_NATURAL_QUERIES.slice(0, 2).map((ex) => (
                        <button
                          key={ex}
                          type="button"
                          onClick={() => setSearchQuery(ex)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#202630] hover:bg-[#2A3240] text-xs text-white"
                        >
                          {ex}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-white/8">
                    {searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => handleSelectResult(res)}
                        className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">{res.title}</p>
                          <p className="text-xs text-[#AEB5C0] truncate mt-0.5">{res.subtitle}</p>
                        </div>
                        <span className="text-xs text-[#AEB5C0] shrink-0 whitespace-nowrap">
                          {res.group}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Global Utilities */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
            <button
              type="button"
              onClick={() => setMobileSearchOpen(true)}
              aria-label="Search features and blueprints"
              className="md:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#AEB5C0] hover:text-white hover:bg-white/5"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Help and how compatibility works"
              className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#AEB5C0] hover:text-white hover:bg-white/5"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Helpful reminders"
                className="relative min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#AEB5C0] hover:text-white hover:bg-white/5 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full bg-[#3F63E8] absolute top-2.5 right-2.5"
                  />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-[#171B22] border border-white/12 rounded-xl shadow-2xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-white/8 flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">Setup Reminders</span>
                    <span className="text-xs font-mono-tabular text-[#AEB5C0]">
                      {notifications.length} {notifications.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="p-5 text-xs text-[#AEB5C0] text-center">
                      You’re all caught up — no reminders right now.
                    </div>
                  ) : (
                    <div className="divide-y divide-white/8">
                      {notifications.map((n) => (
                        <div key={n.id} className="p-3.5 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-medium text-white">{n.title}</p>
                            {!n.read && (
                              <button
                                type="button"
                                onClick={() => markNotificationRead(n.id)}
                                className="text-xs text-[#3F63E8] hover:underline shrink-0"
                              >
                                Dismiss
                              </button>
                            )}
                          </div>
                          <p className="text-xs text-[#AEB5C0] leading-relaxed">{n.detail}</p>
                          {n.actionRoute && (
                            <button
                              type="button"
                              onClick={() => {
                                setRoute(n.actionRoute!);
                                setNotifOpen(false);
                              }}
                              className="text-xs font-medium text-[#3F63E8] hover:text-white transition-colors"
                            >
                              Go there now →
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile Avatar Access */}
            <button
              type="button"
              onClick={() => setRoute('profile')}
              aria-label="Open profile and preferences"
              className="flex items-center gap-2.5 pl-1.5 pr-2 py-1 rounded-lg hover:bg-white/5 transition-colors min-h-[40px]"
            >
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold text-white shrink-0"
                style={{ backgroundColor: profile.avatarAccent }}
              >
                {profile.avatarInitials}
              </span>
              <span className="hidden sm:inline text-xs font-medium text-[#AEB5C0] max-w-[110px] truncate">
                {displayName}
              </span>
            </button>
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8 pb-20 md:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation (52px height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[52px] bg-[#0E1117]/95 backdrop-blur-md border-t border-white/10 grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            route === item.id || (route === 'builder' && item.id === 'blueprints');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setRoute(item.id)}
              className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                isActive ? 'text-[#3F63E8]' : 'text-[#AEB5C0]'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span className="text-[11px] font-medium leading-none">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Search Modal */}
      {mobileSearchOpen && (
        <div className="fixed inset-0 z-50 bg-[#080A0D] flex flex-col p-4">
          <div className="flex items-center gap-2 pb-3 border-b border-white/10">
            <Search className="w-4 h-4 text-[#AEB5C0] shrink-0" />
            <input
              autoFocus
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ask a question or search a feature..."
              className="flex-1 bg-transparent text-sm text-white placeholder-[#AEB5C0]/70 focus:outline-none min-h-[40px]"
            />
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen(false);
                setSearchQuery('');
              }}
              aria-label="Close search"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#AEB5C0]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto pt-3">
            {searchQuery.trim() === '' ? (
              <div className="space-y-3 px-1">
                <p className="text-xs text-[#AEB5C0]">
                  Ask a question in plain English or jump to any feature, routine, or saved blueprint:
                </p>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLE_NATURAL_QUERIES.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setSearchQuery(ex)}
                      className="text-left px-3 py-2 rounded-lg bg-[#171B22] border border-white/10 text-xs text-white"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            ) : searchResults.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <p className="text-sm font-medium text-white">Nothing matched that search</p>
                <p className="text-xs text-[#AEB5C0]">
                  Try another feature name or tap one of these questions.
                </p>
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  {EXAMPLE_NATURAL_QUERIES.slice(0, 2).map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setSearchQuery(ex)}
                      className="px-3 py-1.5 rounded-lg bg-[#171B22] border border-white/10 text-xs text-white"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="divide-y divide-white/8">
                {searchResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => handleSelectResult(res)}
                    className="w-full text-left py-3.5 px-1 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{res.title}</p>
                      <p className="text-xs text-[#AEB5C0] truncate mt-0.5">{res.subtitle}</p>
                    </div>
                    <span className="text-xs text-[#AEB5C0] shrink-0">{res.group}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Help & Support Modal */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-modal-title"
        >
          <div className="w-full max-w-lg bg-[#171B22] border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="help-modal-title" className="font-display text-lg font-semibold text-white">
                Help & How Compatibility Works
              </h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Close help"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#AEB5C0] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-[#AEB5C0] leading-relaxed">
              <p>
                <strong className="text-white">How to get started:</strong> Add the devices you own or plan to buy, explore what they can do together, and build a personal Life Setup Blueprint with step-by-step setup tips.
              </p>
              <p>
                <strong className="text-white">How compatibility is checked:</strong> Every feature is checked against documented model, software, and Samsung Account requirements—with clear review notes and no guesswork.
              </p>
              <p>
                <strong className="text-white">Verified · Conditional · Unverified · Unsupported:</strong>{' '}
                <span className="text-emerald-400">Verified</span> means confirmed for your exact models.{' '}
                <span className="text-sky-400">Conditional</span> means it works when software and account settings match.{' '}
                <span className="text-amber-400">Unverified</span> means a device model isn&apos;t specified yet or another device is needed.{' '}
                <span className="text-rose-400">Unsupported</span> means that model cannot run the feature.
              </p>
              <p>
                <strong className="text-white">Your privacy:</strong> Everything you add stays locally in this browser. This independent concept never scans your devices automatically or connects to Samsung accounts, SmartThings hardware, or Samsung Health.
              </p>
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="min-h-[40px] px-4 py-2 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-xs font-semibold rounded-lg"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

