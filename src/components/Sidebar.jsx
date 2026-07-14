import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Wallet,
  Fingerprint,
  ShieldCheck
} from "lucide-react";

export default function Sidebar({ isDark, toggleTheme, isCollapsed, setIsCollapsed }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Customers", path: "/customers", icon: Users },
    { name: "KYC Verification", path: "/kyc-status", icon: Fingerprint },
    { name: "NPCI Mapping", path: "/npci-status", icon: ShieldCheck },
  ];

  return (
    <>
      {/* Mobile Header Bar */}
      <header className="lg:hidden flex items-center justify-between bg-slate-900 text-white p-4 sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-2">
          <Wallet className="h-6 w-6 text-indigo-400" />
          <span className="font-bold text-lg tracking-wider">APEX BANK</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors text-indigo-400"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors text-white"
            aria-label="Toggle sidebar menu"
          >
            {isMobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-slate-900/60 z-40 backdrop-blur-xs transition-opacity duration-300"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Container (Desktop & Mobile Drawer) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-slate-950 text-slate-100 transition-all duration-300 border-r border-slate-800/50
          ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          ${isCollapsed ? "lg:w-20" : "lg:w-64"}
          w-64 h-full
        `}
      >
        {/* Brand / Logo */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800/60">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="p-2 bg-indigo-600/20 rounded-xl border border-indigo-500/20 shrink-0">
              <Wallet className="h-6 w-6 text-indigo-400 animate-pulse" />
            </div>
            {(!isCollapsed || isMobileOpen) && (
              <span className="font-bold tracking-wider text-xl bg-gradient-to-r from-indigo-200 to-indigo-400 bg-clip-text text-transparent transition-opacity duration-300">
                APEX BANK
              </span>
            )}
          </div>
          {/* Close button for mobile drawer */}
          <button
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileOpen(false)}
                className={({ isActive }) => `
                  flex items-center gap-4 px-4 py-3.5 rounded-xl font-medium tracking-wide transition-all duration-200 group relative
                  ${
                    isActive
                      ? "bg-indigo-600/90 text-white shadow-lg shadow-indigo-600/20 border-r-4 border-indigo-400"
                      : "text-slate-400 hover:text-white hover:bg-slate-900/60"
                  }
                `}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {(!isCollapsed || isMobileOpen) && (
                  <span className="truncate">{item.name}</span>
                )}
                {/* Collapsed Tooltip */}
                {isCollapsed && !isMobileOpen && (
                  <div className="absolute left-16 hidden group-hover:block bg-slate-900 text-slate-100 text-xs px-2.5 py-1.5 rounded-md border border-slate-700 whitespace-nowrap shadow-xl z-50">
                    {item.name}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Area with Theme & Collapse Toggles */}
        <div className="p-4 border-t border-slate-800/60 space-y-3">
          {/* Theme Toggle (Desktop Only) */}
          <button
            onClick={toggleTheme}
            className="hidden lg:flex w-full items-center gap-4 px-4 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900/60 transition-colors"
          >
            {isDark ? (
              <>
                <Sun className="h-5 w-5 text-yellow-400 shrink-0" />
                {!isCollapsed && <span className="text-sm font-medium">Light Mode</span>}
              </>
            ) : (
              <>
                <Moon className="h-5 w-5 shrink-0" />
                {!isCollapsed && <span className="text-sm font-medium">Dark Mode</span>}
              </>
            )}
          </button>

          {/* Sidebar Collapse Toggle (Desktop Only) */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex w-full items-center justify-center p-2.5 rounded-xl bg-slate-900/40 border border-slate-850 hover:bg-slate-900/90 text-slate-400 hover:text-white transition-colors"
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
        </div>
      </aside>
    </>
  );
}
