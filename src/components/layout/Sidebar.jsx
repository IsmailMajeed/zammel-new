"use client";

import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { TbLayoutDashboard } from "react-icons/tb";
import {
  FaBox,
  FaShoppingCart,
  FaUsers,
  FaUserEdit,
  FaCog,
  FaEnvelope
} from "react-icons/fa";
import { usePathname } from "next/navigation";

// Accordion navigation configuration in a single array for easier management
const accordionMenus = [
  {
    title: "Products",
    id: "products",
    icon: <FaBox />,
    items: [
      { href: "/admin/products/list", label: "All Products" },
      { href: "/admin/products/add", label: "Add Product" },
      { href: "/admin/products/categories", label: "Categories" }
    ]
  },
  {
    title: "Orders",
    id: "orders",
    icon: <FaShoppingCart />,
    items: [
      { href: "/admin/orders/list", label: "All Orders" }
    ]
  },
  {
    title: "Customers",
    id: "customers",
    icon: <FaUsers />,
    items: [
      { href: "/admin/customers/list", label: "All Customers" }
    ]
  }
];

// Sidebar component
export default function Sidebar() {
  const pathname = usePathname();
  const matchedAccordionId = useMemo(() => {
    for (const menu of accordionMenus) {
      if (menu.items.some(item => item.href === pathname)) {
        return menu.id;
      }
    }
    return null;
  }, [pathname]);

  const [manualAccordion, setManualAccordion] = useState(undefined);
  const activeAccordion = manualAccordion !== undefined ? manualAccordion : matchedAccordionId;

  const handleAccordionToggle = useCallback(
    (id) => setManualAccordion(prev => {
      const current = prev !== undefined ? prev : matchedAccordionId;
      return current === id ? null : id;
    }),
    [matchedAccordionId]
  );

  return (
    <motion.div
      initial={{ x: -24, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="sidebar fixed left-0 top-0 md:left-3 max-md:-left-full md:top-20 bottom-0 md:bottom-3 w-64 rounded-xl border border-hairline bg-cardBackground pt-20 md:pt-4 pb-4 z-40 shadow-sm max-md:transition-all max-md:duration-300 flex flex-col justify-between"
    >
      <div className="space-y-4 overflow-y-auto px-3">
        <div>
          <p className="px-3 mb-1.5 text-xs font-medium text-mutedForeground">
            Workspace
          </p>
          <nav>
            <Link
              href="/admin"
              className={`h-9 px-3 rounded-lg text-sm transition-colors duration-150 flex items-center gap-x-2.5 ${
                pathname === "/admin"
                  ? "bg-cream/65 text-burgundy font-medium"
                  : "text-cardForeground/85 hover:bg-secondaryBackground"
              }`}
            >
              <TbLayoutDashboard className="w-4 h-4 shrink-0" />
              <span>Dashboard</span>
            </Link>
          </nav>
        </div>

        <div className="space-y-1">
          <p className="px-3 mb-1 text-xs font-medium text-mutedForeground">
            Operations
          </p>
          {accordionMenus.map(menu => (
            <AccordionMenu
              key={menu.id}
              {...menu}
              active={activeAccordion === menu.id}
              onToggle={() => handleAccordionToggle(menu.id)}
            />
          ))}
        </div>

        <div className="space-y-0.5 pt-1 border-t border-hairline">
          <p className="px-3 pt-2 mb-1 text-xs font-medium text-mutedForeground">
            Configuration
          </p>
          <Link
            href="/admin/newsletter"
            className={`h-9 px-3 rounded-lg text-sm transition-colors duration-150 flex items-center gap-x-2.5 ${
              pathname === "/admin/newsletter"
                ? "bg-cream/65 text-burgundy font-medium"
                : "text-cardForeground/85 hover:bg-secondaryBackground"
            }`}
          >
            <FaEnvelope className="w-3.5 h-3.5 shrink-0" />
            <span>Newsletter</span>
          </Link>
          <Link
            href="/admin/settings"
            className={`h-9 px-3 rounded-lg text-sm transition-colors duration-150 flex items-center gap-x-2.5 ${
              pathname === "/admin/settings"
                ? "bg-cream/65 text-burgundy font-medium"
                : "text-cardForeground/85 hover:bg-secondaryBackground"
            }`}
          >
            <FaCog className="w-3.5 h-3.5 shrink-0" />
            <span>Settings</span>
          </Link>
          <Link
            href="/admin/profile"
            className={`h-9 px-3 rounded-lg text-sm transition-colors duration-150 flex items-center gap-x-2.5 ${
              pathname === "/admin/profile"
                ? "bg-cream/65 text-burgundy font-medium"
                : "text-cardForeground/85 hover:bg-secondaryBackground"
            }`}
          >
            <FaUserEdit className="w-3.5 h-3.5 shrink-0" />
            <span>Profile Settings</span>
          </Link>
        </div>
      </div>

      <div className="px-4 pt-3 border-t border-hairline">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-9 items-center justify-between rounded-lg border border-hairline bg-secondaryBackground/60 px-3 text-xs font-medium text-ink transition-colors hover:bg-cream/55 hover:text-burgundy"
        >
          <span>View Storefront</span>
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </motion.div>
  );
}

// Accordion menu for sidebar
function AccordionMenu({ title, id, active, onToggle, items, icon }) {
  const pathname = usePathname();

  const isCurrentPathInItems = useMemo(
    () => items.some(item => item.href === pathname),
    [items, pathname]
  );

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className={`flex justify-between items-center w-full h-9 px-3 rounded-lg text-sm transition-colors duration-150 ${
          isCurrentPathInItems || active
            ? "bg-secondaryBackground text-ink font-medium"
            : "text-cardForeground/85 hover:bg-secondaryBackground/70"
        }`}
        aria-expanded={active}
        aria-controls={`accordion-items-${id}`}
      >
        <div className="flex gap-x-2.5 items-center">
          <span className="w-4 flex items-center justify-center text-mutedForeground">
            {icon}
          </span>
          <span>{title}</span>
        </div>
        <motion.span
          animate={{ rotate: active ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-mutedForeground"
        >
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M19 9l-7 7-7-7"
            ></path>
          </svg>
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {active && (
          <motion.div
            id={`accordion-items-${id}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pl-7 pr-1 py-1 space-y-0.5">
              {items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block h-8 leading-8 px-3 rounded-md text-xs transition-colors duration-150 ${
                    item.href === pathname
                      ? "bg-cream/65 text-burgundy font-medium"
                      : "text-mutedForeground hover:bg-secondaryBackground/60 hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
