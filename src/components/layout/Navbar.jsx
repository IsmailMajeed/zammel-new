// Aik kaam kro.Search chala do.Search me wo sary links daal do jitni navigations possible ha.Or layout acha sa rekhna

"use client"

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"
import { FaBell, FaUser, FaUsers, FaSearch, FaLanguage, FaMoon, FaSun, FaBook, FaUniversity, FaHome, FaUserAlt, FaList, FaUserPlus, FaSignOutAlt, FaUserCircle, FaBox, FaShoppingCart, FaChartLine, FaCog, FaTags, FaStore, FaFileInvoice } from "react-icons/fa"
import { RiArrowDropDownLine } from "react-icons/ri";

import { MdOutlinePending } from "react-icons/md";
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { useSelector, useDispatch } from "react-redux"
import { logout as logoutAction } from "@/redux/slices/User"
import { logoutAdmin as logoutAdminAction } from "@/redux/slices/AdminUser"
import { useRouter, usePathname } from "next/navigation"
import { useLogoutMutation } from "@/redux/api/Auth"
import Image from "next/image";
import BRAND from "@/utils/brandConstants";
import ZammelLogoSvg from "@/components/brand/ZammelLogoSvg";
import { useGetAdminNotificationsQuery, useMarkAdminNotificationReadMutation } from "@/redux/api/Notifications";
// import ThemeToggleButton from "../ToggleThemeButton";

const navigations = [
  {
    name: "Dashboard",
    href: "/admin",
    icon: <FaHome className="text-ink-secondary" />
  },
  {
    name: "Products",
    href: "/admin/products/list",
    icon: <FaBox className="text-ink-secondary" />,
    subItems: [
      {
        name: "Add Product",
        href: "/admin/products/add",
        icon: <FaUserPlus className="text-ink-secondary" />
      },
      {
        name: "Categories",
        href: "/admin/products/categories",
        icon: <FaTags className="text-ink-secondary" />
      }
    ]
  },
  {
    name: "Orders",
    href: "/admin/orders/list",
    icon: <FaShoppingCart className="text-ink-secondary" />,
  },
  {
    name: "Customers",
    href: "/admin/customers/list",
    icon: <FaUsers className="text-ink-secondary" />
  },
  {
    name: "Profile",
    href: "/admin/profile",
    icon: <FaUserCircle className="text-ink-secondary" />
  }
];


// Helper function to get notification icon
const getNotificationIcon = (type) => {
  const icons = {
    order_placed: <FaShoppingCart className="text-ink-secondary" />,
    order_processing: <FaBox className="text-ink-secondary" />,
    order_shipped: <FaFileInvoice className="text-ink-secondary" />,
    order_delivered: <FaFileInvoice className="text-ink-secondary" />,
    order_cancelled: <FaFileInvoice className="text-ink-secondary" />,
    payment_paid: <FaChartLine className="text-ink-secondary" />,
    payment_failed: <FaFileInvoice className="text-ink-secondary" />,
    payment_refunded: <FaChartLine className="text-ink-secondary" />,
    product_back_in_stock: <FaBox className="text-ink-secondary" />,
    price_drop: <FaChartLine className="text-ink-secondary" />,
    new_product: <FaBox className="text-ink-secondary" />,
    system: <FaBell className="text-ink-secondary" />
  };
  return icons[type] || <FaBell className="text-ink-secondary" />;
};

export default function Navbar() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);
  const adminUser = useSelector((state) => state.adminUser.user);
  const [logoutApi] = useLogoutMutation();
  const [isLoading, setIsLoading] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const dropdownRef = useRef(null);
  const notificationRef = useRef(null);
  const router = useRouter();
  const pathname = usePathname();
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // Admin notifications
  const { data: notificationsData, refetch: refetchNotifications } = useGetAdminNotificationsQuery({
    read: 'false',
    limit: 10
  }, {
    skip: !adminUser || !isMounted, // Only fetch if admin is logged in and component is mounted
    pollingInterval: 30000 // Poll every 30 seconds for new notifications
  });
  const [markNotificationRead] = useMarkAdminNotificationReadMutation();

  const notifications = notificationsData?.data?.notifications || [];
  const unreadCount = notificationsData?.data?.unreadCount || 0;

  // const [isDarkMode, setIsDarkMode] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [selectedNotification, setSelectedNotification] = useState(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = async (notification) => {
    setSelectedNotification(notification);

    // Mark as read if unread
    if (!notification.read) {
      try {
        await markNotificationRead({ id: notification._id, read: true }).unwrap();
        refetchNotifications();
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    }

    // Navigate to link if available
    if (notification.link) {
      router.push(notification.link);
      setIsNotificationsOpen(false);
    }
  };

  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
    setSelectedIndex(-1);
    if (query.trim() === '') {
      setSearchResults([]);
      return;
    }

    // Search through main items and subitems
    const results = [];
    navigations.forEach(item => {
      if (item.name.toLowerCase().includes(query.toLowerCase())) {
        results.push(item);
      }
      if (item.subItems) {
        item.subItems.forEach(subItem => {
          if (subItem.name.toLowerCase().includes(query.toLowerCase())) {
            results.push({ ...subItem, isSubItem: true });
          }
        });
      }
    });
    setSearchResults(results);
  }, []);

  const handleKeyDown = (e) => {
    if (searchResults.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev =>
          prev < searchResults.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev =>
          prev > 0 ? prev - 1 : searchResults.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          router.push(searchResults[selectedIndex].href);
          setSearchQuery('');
          setSearchResults([]);
          setSelectedIndex(-1);
        }
        break;
      case 'Escape':
        setSearchResults([]);
        setSelectedIndex(-1);
        break;
    }
  };

  useEffect(() => {
    if (selectedIndex >= 0) {
      const selectedElement = document.getElementById(`search-result-${selectedIndex}`);
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }

    if (isProfileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isProfileOpen]);

  const toggleSidebar = useCallback(() => {
    document.querySelector(".sidebar")?.classList.toggle("max-md:-left-full")
  }, [])

  useEffect(() => {
    document.querySelector(".sidebar")?.classList.add("max-md:-left-full")
  }, [pathname]);

  return (
    <nav className="bg-cardBackground text-bodyForeground border-b border-hairline px-4 md:px-6 h-16 flex items-center fixed top-0 z-50 w-full">
      <div className="grid grid-cols-2 md:grid-cols-3 items-center w-full">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Toggle admin sidebar"
            className="p-1.5 rounded-lg text-ink hover:bg-secondaryBackground md:hidden transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M4 6h16M4 12h16M4 18h16"></path>
            </svg>
          </button>
          <Link href="/admin" className="inline-flex items-center gap-2.5">
            <ZammelLogoSvg size={24} accentColor="#590907" inkColor="#1A1917" />
            <span className="brand-wordmark text-lg text-burgundy tracking-[0.22em]">
              {BRAND.name}
            </span>
            <span className="hidden sm:inline-block rounded bg-cream/70 px-2 py-0.5 text-[11px] font-medium text-burgundy">
              Admin
            </span>
          </Link>
        </div>

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 max-w-md mx-auto w-full relative">
          <div className="relative w-full">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mutedForeground w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Jump to page..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full h-9 pl-9 pr-4 rounded-lg border border-hairline focus:outline-none focus:border-burgundy transition-colors bg-inputBackground text-sm text-inputForeground placeholder:text-mutedForeground"
              onFocus={() => handleSearch(searchQuery)}
              onBlur={() => {
                setTimeout(() => {
                  setSearchResults([]);
                  setSelectedIndex(-1);
                }, 200);
              }}
            />
          </div>

          <AnimatePresence>
            {searchResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-full left-0 w-full bg-popoverBackground border border-hairline shadow-lg rounded-xl mt-2 z-50 max-h-[250px] overflow-y-auto py-1"
              >
                {searchResults.map((result, index) => (
                  <Link
                    key={`${result.name}-${result.href}-${index}`}
                    id={`search-result-${index}`}
                    href={result.href || '#'}
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResults([]);
                      setSelectedIndex(-1);
                    }}
                  >
                    <div
                      className={`px-3.5 py-2.5 text-sm cursor-pointer transition-colors duration-150 flex items-center gap-3 ${
                        selectedIndex === index ? 'bg-cream/55 text-burgundy' : 'text-popoverForeground hover:bg-secondaryBackground'
                      }`}
                      onMouseEnter={() => setSelectedIndex(index)}
                    >
                      <span className="text-sm text-mutedForeground">{result.icon}</span>
                      <span>{result.name}</span>
                    </div>
                  </Link>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-end gap-2">
          <div className="relative max-md:hidden" ref={notificationRef}>
            <button
              type="button"
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              aria-label="Open notifications"
              className="p-2 rounded-lg text-ink-secondary hover:bg-secondaryBackground hover:text-ink transition-colors relative"
            >
              <FaBell className="w-4 h-4" />
              <AnimatePresence>
                {isMounted && unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    className="absolute top-1 right-1 bg-primary text-cream text-[9px] font-medium rounded-full min-w-[14px] h-[14px] px-1 flex items-center justify-center tabular-nums"
                  >
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <AnimatePresence>
              {isMounted && isNotificationsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute top-full right-0 w-72 bg-popoverBackground border border-hairline shadow-lg rounded-xl mt-2 z-50 max-h-[350px] overflow-y-auto"
                >
                  {notifications.length > 0 ? (
                    <>
                      {notifications.map((notification) => (
                        <div
                          key={notification._id}
                          onClick={() => handleNotificationClick(notification)}
                          className={`flex items-center gap-3 p-3 cursor-pointer transition-colors duration-150 hover:bg-secondaryBackground border-b border-hairline last:border-b-0 ${
                            !notification.read ? 'bg-cream/30' : ''
                          }`}
                        >
                          <span className="flex-shrink-0 text-mutedForeground">
                            {getNotificationIcon(notification.type)}
                          </span>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-popoverForeground truncate">
                              {notification.title}
                            </h4>
                            <p className="text-xs text-mutedForeground truncate">
                              {notification.message}
                            </p>
                          </div>
                          {!notification.read && (
                            <span className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
                          )}
                        </div>
                      ))}
                      {unreadCount > notifications.length && (
                        <div className="p-3 border-t border-hairline">
                          <Link
                            href="/admin"
                            onClick={() => setIsNotificationsOpen(false)}
                            className="text-xs text-primary hover:text-primaryHover font-medium text-center block"
                          >
                            View all notifications ({unreadCount})
                          </Link>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="p-4 text-center text-xs text-mutedForeground">
                      No notifications
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="px-2 py-1.5 rounded-lg hover:bg-secondaryBackground transition-colors duration-150 flex items-center gap-2 outline-none"
            >
              <div className="bg-cream text-burgundy w-7 h-7 rounded-full flex items-center justify-center">
                <FaUser size={11} />
              </div>
              <span className="hidden md:inline text-sm font-medium text-ink">
                {(isMounted && (adminUser?.name || user?.username)) || 'Admin'}
              </span>
              <RiArrowDropDownLine className="text-mutedForeground w-5 h-5" />
            </button>

            <AnimatePresence>
              {isProfileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 mt-2 w-60 bg-popoverBackground border border-hairline rounded-xl overflow-hidden shadow-lg"
                >
                  <div className="p-4 border-b border-hairline">
                    <div className="flex items-center gap-3">
                      <div className="bg-cream text-burgundy w-9 h-9 rounded-full flex items-center justify-center shrink-0">
                        <FaUser className="text-sm" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-medium text-sm text-popoverForeground truncate">
                          {(isMounted && (adminUser?.name || user?.username)) || 'Admin'}
                        </h4>
                        <p className="text-xs text-mutedForeground truncate">
                          {(isMounted && (adminUser?.email || user?.email)) || ''}
                        </p>
                      </div>
                    </div>
                  </div>

                  <ul className="py-1.5">
                    <li>
                      <Link
                        href="/admin/profile"
                        className="px-4 py-2 text-sm flex items-center gap-2.5 text-popoverForeground hover:bg-secondaryBackground transition-colors"
                      >
                        <FaUserCircle className="text-mutedForeground" />
                        <span>Profile Settings</span>
                      </Link>
                    </li>

                    <li>
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={async () => {
                          try {
                            setIsLoading(true);
                            try {
                              await logoutApi().unwrap();
                            } catch (e) { }
                            const isInAdmin = pathname?.startsWith('/admin');
                            if (isInAdmin) {
                              dispatch(logoutAdminAction());
                              router.push("/auth/admin/login");
                            } else {
                              dispatch(logoutAction());
                              router.push("/auth/login");
                            }
                          } finally {
                            setIsLoading(false);
                          }
                        }}
                        className="w-full text-left px-4 py-2 text-sm cursor-pointer flex items-center gap-2.5 text-red-700 hover:bg-red-50 transition-colors disabled:opacity-50"
                      >
                        <FaSignOutAlt />
                        <span>{isLoading ? 'Signing out...' : 'Sign out'}</span>
                      </button>
                    </li>
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </nav>
  )
}
