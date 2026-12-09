
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Package,
  Wallet,
  ClipboardCheck,
  Lightbulb,
  Settings,
} from "lucide-react";

import "./Sidebar.css";

const menuItems = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Sales", href: "/sales", icon: ChartNoAxesCombined },
  { title: "Stock", href: "/stock", icon: Package },
  { title: "Expenses", href: "/expenses", icon: Wallet },
  { title: "Marketing", href: "/marketing", icon: ClipboardCheck },
  { title: "Strategies", href: "/strategies", icon: Lightbulb },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>outfywears<span>.</span></h2>
          <p>Business Manager</p>
        </div>

        <div className="sidebar-menu">
          <p className="sidebar-label">MENU</p>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                href={item.href}
                key={item.title}
                className={`sidebar-link ${active ? "active" : ""}`}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <Link href="/settings" className="sidebar-link">
            <Settings size={19} strokeWidth={1.8} />
            <span>Settings</span>
          </Link>

          <div className="sidebar-business">
            <div className="business-avatar">T</div>
            <div>
              <h4>My Business</h4>
              <p>Business Account</p>
            </div>
          </div>
        </div>
      </aside>

      <header className="mobile-header">
        <h2>outfywears<span>.</span></h2>
        <span>Business Manager</span>
      </header>

      <nav className="mobile-navigation">
        {menuItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              href={item.href}
              key={item.title}
              className={`mobile-nav-link ${active ? "active" : ""}`}
            >
              <Icon size={20} strokeWidth={1.8} />
              <span>{item.title}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
