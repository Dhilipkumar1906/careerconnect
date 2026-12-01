
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  LogOut,
  Bookmark,
  LayoutDashboard,
  Bell,
  CheckCheck,
  X,
  Trash2,
  Menu,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [deletingNotification, setDeletingNotification] = useState(null);
  const [clearingAll, setClearingAll] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Logout
  const handleLogout = async () => {
    try {
      await logout();
      setNotifications([]);
      setUnreadCount(0);
      setShowNotifications(false);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowNotifications(false);
  }, [location.pathname]);

  // Fetch notifications
  const fetchNotifications = async (showLoader = false) => {
    if (!user) return;

    try {
      if (showLoader) setLoadingNotifications(true);

      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      if (showLoader) setLoadingNotifications(false);
    }
  };

  // Initial fetch and automatic refresh every 30 seconds
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [user?._id, user?.id]);

  // Mark one notification as read and navigate
  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await api.patch(
          `/notifications/${notification._id}/read`
        );

        setNotifications((previous) =>
          previous.map((item) =>
            item._id === notification._id
              ? { ...item, isRead: true }
              : item
          )
        );

        setUnreadCount((previous) => Math.max(0, previous - 1));
      }

      setShowNotifications(false);

      if (notification.link) {
        navigate(notification.link);
      }
    } catch (error) {
      console.error("Failed to open notification:", error);
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  // Delete one notification
  const handleDeleteNotification = async (notificationId) => {
    try {
      setDeletingNotification(notificationId);

      await api.delete(`/notifications/${notificationId}`);

      const deletedNotification = notifications.find(
        (item) => item._id === notificationId
      );

      setNotifications((previous) =>
        previous.filter((item) => item._id !== notificationId)
      );

      if (deletedNotification && !deletedNotification.isRead) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }
    } catch (error) {
      console.error("Failed to delete notification:", error);
      alert("Unable to delete notification. Please try again.");
    } finally {
      setDeletingNotification(null);
    }
  };

  // Clear all notifications
  const handleClearAll = async () => {
    if (notifications.length === 0 || clearingAll) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete all notifications? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setClearingAll(true);

      await api.delete("/notifications/clear-all");

      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to clear notifications:", error);
      alert("Unable to clear notifications. Please try again.");
    } finally {
      setClearingAll(false);
    }
  };

  // Format notification date
  const formatNotificationTime = (date) => {
    if (!date) return "";

    const notificationDate = new Date(date);

    if (Number.isNaN(notificationDate.getTime())) return "";

    return notificationDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  // Notification icons
  const getNotificationIcon = (type) => {
    switch (type) {
      case "new_application":
        return "📄";
      case "application_shortlisted":
        return "⭐";
      case "interview_scheduled":
        return "📅";
      case "application_hired":
        return "🎉";
      case "application_rejected":
        return "📢";
      default:
        return "🔔";
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-green-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">

        {/* Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-leaf-soft text-brand-light">
            <BriefcaseBusiness size={23} />
          </span>

          <span className="font-heading text-xl font-extrabold tracking-tight text-brand">
            CareerConnect
          </span>
        </Link>

        {/* Public Navigation */}
        {!user && (
          <nav className="hidden items-center gap-2 md:flex">
            {[
              { name: "Home", path: "/" },
              { name: "Jobs", path: "/jobs" },
              { name: "About", path: "/about" },
            ].map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  isActive(item.path)
                    ? "bg-leaf-soft text-brand"
                    : "text-slate-600 hover:bg-leaf-soft hover:text-brand"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          {user ? (
            <>
              {/* Employee Navigation */}
              {user.role === "employee" && (
                <nav className="hidden items-center gap-1 sm:gap-2 md:flex">
                  <Link
                    to="/employee/dashboard"
                    title="Dashboard"
                    className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                      isActive("/employee/dashboard")
                        ? "bg-leaf-soft text-brand"
                        : "text-slate-600 hover:bg-leaf-soft hover:text-brand"
                    }`}
                  >
                    <LayoutDashboard size={16} />
                    <span className="hidden sm:inline">Dashboard</span>
                  </Link>

                  <Link
                    to="/employee/saved-jobs"
                    title="Saved Jobs"
                    className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                      isActive("/employee/saved-jobs")
                        ? "bg-leaf-soft text-brand"
                        : "text-slate-600 hover:bg-leaf-soft hover:text-brand"
                    }`}
                  >
                    <Bookmark size={16} />
                    <span className="hidden sm:inline">Saved Jobs</span>
                  </Link>
                </nav>
              )}

              {/* Employer Navigation */}
              {user.role === "employer" && (
                <Link
                  to="/employer/dashboard"
                  className={`hidden rounded-full px-4 py-2 text-sm font-semibold transition md:block ${
                    isActive("/employer/dashboard")
                      ? "bg-leaf-soft text-brand"
                      : "text-slate-600 hover:bg-leaf-soft hover:text-brand"
                  }`}
                >
                  Dashboard
                </Link>
              )}

              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    const nextState = !showNotifications;

                    setShowNotifications(nextState);

                    if (nextState) {
                      fetchNotifications(true);
                    }
                  }}
                  title="Notifications"
                  aria-label="Notifications"
                  aria-expanded={showNotifications}
                  className={`relative grid h-10 w-10 place-items-center rounded-full transition ${
                    showNotifications
                      ? "bg-leaf-soft text-brand"
                      : "text-slate-600 hover:bg-leaf-soft hover:text-brand"
                  }`}
                >
                  <Bell size={21} />

                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown */}
                {showNotifications && (
                  <>
                    {/* Close dropdown when clicking outside */}
                    <button
                      type="button"
                      aria-label="Close notifications"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setShowNotifications(false)}
                    />

                    <div className="absolute right-0 top-14 z-50 w-[min(380px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-green-100 bg-white shadow-xl">

                      {/* Dropdown Header */}
                      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
                        <div>
                          <h3 className="font-heading text-base font-bold text-slate-800">
                            Notifications
                          </h3>

                          <p className="mt-0.5 text-xs text-slate-500">
                            {unreadCount} unread notifications
                          </p>
                        </div>

                        <div className="flex items-center gap-1">

                          {/* Mark All as Read */}
                          {unreadCount > 0 && (
                            <button
                              type="button"
                              onClick={handleMarkAllRead}
                              title="Mark all as read"
                              className="flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold text-brand transition hover:bg-leaf-soft"
                            >
                              <CheckCheck size={15} />
                              <span className="hidden sm:inline">
                                Read All
                              </span>
                            </button>
                          )}

                          {/* Clear All */}
                          {notifications.length > 0 && (
                            <button
                              type="button"
                              onClick={handleClearAll}
                              disabled={clearingAll}
                              title="Clear all notifications"
                              className="flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Trash2 size={15} />
                              <span className="hidden sm:inline">
                                {clearingAll ? "Clearing..." : "Clear All"}
                              </span>
                            </button>
                          )}

                          {/* Close */}
                          <button
                            type="button"
                            onClick={() => setShowNotifications(false)}
                            aria-label="Close"
                            className="grid h-8 w-8 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          >
                            <X size={17} />
                          </button>
                        </div>
                      </div>

                      {/* Notification List */}
                      <div className="max-h-[420px] overflow-y-auto">

                        {loadingNotifications ? (
                          <div className="px-4 py-10 text-center text-sm text-slate-500">
                            Loading notifications...
                          </div>
                        ) : notifications.length === 0 ? (
                          <div className="px-4 py-10 text-center">
                            <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-leaf-soft text-brand">
                              <Bell size={22} />
                            </span>

                            <p className="font-semibold text-slate-700">
                              No notifications yet
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Your notifications will appear here.
                            </p>
                          </div>
                        ) : (
                          notifications.map((notification) => (
                            <div
                              key={notification._id}
                              className={`flex gap-2 border-b border-slate-100 px-3 py-3 transition hover:bg-green-50 ${
                                !notification.isRead
                                  ? "bg-green-50/60"
                                  : ""
                              }`}
                            >
                              {/* Notification Content */}
                              <button
                                type="button"
                                onClick={() =>
                                  handleNotificationClick(notification)
                                }
                                className="flex min-w-0 flex-1 gap-3 text-left"
                              >
                                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-leaf-soft text-lg">
                                  {getNotificationIcon(notification.type)}
                                </span>

                                <span className="min-w-0 flex-1">
                                  <span className="flex items-start justify-between gap-2">
                                    <span className="text-sm font-bold text-slate-800">
                                      {notification.title}
                                    </span>

                                    {!notification.isRead && (
                                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-green-600" />
                                    )}
                                  </span>

                                  <span className="mt-1 block text-xs leading-5 text-slate-600">
                                    {notification.message}
                                  </span>

                                  <span className="mt-2 block text-[10px] text-slate-400">
                                    {formatNotificationTime(
                                      notification.createdAt
                                    )}
                                  </span>
                                </span>
                              </button>

                              {/* Delete Individual Notification */}
                              <button
                                type="button"
                                title="Delete notification"
                                aria-label="Delete notification"
                                disabled={
                                  deletingNotification === notification._id
                                }
                                onClick={() =>
                                  handleDeleteNotification(notification._id)
                                }
                                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Dropdown Footer */}
                      {notifications.length > 0 && (
                        <div className="border-t border-slate-100 px-4 py-3 text-center">
                          <p className="text-[11px] text-slate-400">
                            Showing your latest {notifications.length} notifications
                          </p>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* User Name */}
              <span className="hidden max-w-40 truncate text-sm font-semibold text-slate-600 sm:block">
                {user.name}
              </span>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-full border border-red-100 px-2.5 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 sm:px-4"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              {/* Login */}
              <Link
                to="/login"
                className="rounded-full px-3 py-2 text-sm font-semibold text-brand transition hover:bg-leaf-soft sm:px-4"
              >
                Login
              </Link>

              {/* Get Started */}
              <Link
                to="/register/employee"
                className="rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 sm:px-5"
              >
                Get Started
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-700 transition hover:bg-leaf-soft md:hidden"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-green-100 bg-white px-4 py-4 shadow-lg md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1">
            {!user ? (
              <>
                {[
                  { name: "Home", path: "/" },
                  { name: "Jobs", path: "/jobs" },
                  { name: "About", path: "/about" },
                ].map((item) => (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-xl px-4 py-3 text-sm font-semibold ${
                      isActive(item.path)
                        ? "bg-leaf-soft text-brand"
                        : "text-slate-600 hover:bg-leaf-soft"
                    }`}
                  >
                    {item.name}
                  </Link>
                ))}
              </>
            ) : user.role === "employee" ? (
              <>
                <Link
                  to="/employee/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl px-4 py-3 text-sm font-semibold ${
                    isActive("/employee/dashboard")
                      ? "bg-leaf-soft text-brand"
                      : "text-slate-600 hover:bg-leaf-soft"
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/employee/saved-jobs"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl px-4 py-3 text-sm font-semibold ${
                    isActive("/employee/saved-jobs")
                      ? "bg-leaf-soft text-brand"
                      : "text-slate-600 hover:bg-leaf-soft"
                  }`}
                >
                  Saved Jobs
                </Link>
              </>
            ) : user.role === "employer" ? (
              <Link
                to="/employer/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-xl px-4 py-3 text-sm font-semibold ${
                  isActive("/employer/dashboard")
                    ? "bg-leaf-soft text-brand"
                    : "text-slate-600 hover:bg-leaf-soft"
                }`}
              >
                Employer Dashboard
              </Link>
            ) : null}

            {user && (
              <div className="mt-2 border-t border-slate-100 px-4 pt-3 text-xs font-medium text-slate-500">
                Signed in as <span className="font-bold text-slate-700">{user.name}</span>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
