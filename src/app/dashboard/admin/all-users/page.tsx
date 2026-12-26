
"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  Search,
  RefreshCw,
  Users,
  ShieldCheck,
  UserRound,
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Crown,
  MapPin,
  Droplets,
  CalendarDays,
  X,
  ShieldAlert,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type UserRole = "donor" | "volunteer" | "admin";
type UserStatus = "active" | "blocked";

type AdminUser = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  role?: UserRole;
  status?: UserStatus;
  createdAt?: string;
};

type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

type DialogAction =
  | { type: "status"; value: UserStatus }
  | { type: "role"; value: UserRole };

const initialPagination: Pagination = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 0,
};

export default function AdminAllUsersPage() {
  const { data: session } = authClient.useSession();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] =
    useState<Pagination>(initialPagination);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  const [selectedUser, setSelectedUser] =
    useState<AdminUser | null>(null);
  const [dialogAction, setDialogAction] =
    useState<DialogAction | null>(null);

  const currentUserEmail = session?.user?.email?.toLowerCase();

  const glassCard =
    "rounded-2xl border border-white/10 bg-white/[0.04] shadow-xl shadow-black/10 backdrop-blur-xl";

  // Fetch users
  const fetchUsers = useCallback(async (signal: AbortSignal) => {
    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;

    if (!token) {
      throw new Error(
        "Authentication token not found. Please login again."
      );
    }

    const params = new URLSearchParams({
      search,
      role: roleFilter,
      status: statusFilter,
      page: String(page),
      limit: "10",
    });

    const response = await fetch(
      `${API_URL}/api/admin/users?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
        signal,
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to load users.");
    }

    setUsers(result.data || []);
    setPagination(result.pagination || initialPagination);
    setError("");
  }, [search, roleFilter, statusFilter, page]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.resolve().then(async () => {
      if (!active) return;

      try {
        await fetchUsers(controller.signal);
      } catch (err) {
        if (!active || controller.signal.aborted) return;

        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong.";

        setError(message);
        toast.error(message);
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [fetchUsers, reloadKey]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleRoleFilter = (value: string) => {
    setLoading(true);
    setPage(1);
    setRoleFilter(value);
  };

  const handleStatusFilter = (value: string) => {
    setLoading(true);
    setPage(1);
    setStatusFilter(value);
  };

  const handleRefresh = () => {
    setLoading(true);
    setReloadKey((previous) => previous + 1);
  };

  // Open role confirmation dialog
  const openRoleDialog = (
    user: AdminUser,
    newRole: UserRole
  ) => {
    setSelectedUser(user);
    setDialogAction({
      type: "role",
      value: newRole,
    });
  };

  // Open status confirmation dialog
  const openStatusDialog = (user: AdminUser) => {
    const currentStatus = user.status || "active";
    const newStatus: UserStatus =
      currentStatus === "blocked" ? "active" : "blocked";

    setSelectedUser(user);
    setDialogAction({
      type: "status",
      value: newStatus,
    });
  };

  // Close confirmation dialog
  const closeDialog = () => {
    if (actionLoading) return;

    setSelectedUser(null);
    setDialogAction(null);
  };

  // Confirm role change
  const confirmRoleChange = async (
    user: AdminUser,
    newRole: UserRole
  ) => {
    try {
      setActionLoading(user._id);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found.");
      }

      const response = await fetch(
        `${API_URL}/api/admin/users/${user._id}/role`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role: newRole }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update user role."
        );
      }

      const roleLabel = {
        donor: "a Donor",
        volunteer: "a Volunteer",
        admin: "an Admin",
      };

      toast.success(
        `${user.name} is now ${roleLabel[newRole]}.`
      );

      setSelectedUser(null);
      setDialogAction(null);
      handleRefresh();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to update user role."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Confirm Block / Unblock
  const confirmStatusChange = async (
    user: AdminUser,
    newStatus: UserStatus
  ) => {
    try {
      setActionLoading(user._id);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found.");
      }

      const response = await fetch(
        `${API_URL}/api/admin/users/${user._id}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update user status."
        );
      }

      toast.success(
        `${user.name} has been ${
          newStatus === "blocked" ? "blocked" : "unblocked"
        } successfully.`
      );

      setSelectedUser(null);
      setDialogAction(null);
      handleRefresh();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to update user status."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Confirm selected dialog action
  const handleDialogConfirm = async () => {
    if (!selectedUser || !dialogAction) return;

    if (dialogAction.type === "role") {
      await confirmRoleChange(
        selectedUser,
        dialogAction.value
      );
      return;
    }

    await confirmStatusChange(
      selectedUser,
      dialogAction.value
    );
  };

  const formatDate = (date?: string) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getRoleStyle = (role?: UserRole) => {
    switch (role || "donor") {
      case "admin":
        return "border-purple-400/20 bg-purple-500/10 text-purple-300";
      case "volunteer":
        return "border-blue-400/20 bg-blue-500/10 text-blue-300";
      default:
        return "border-rose-400/20 bg-rose-500/10 text-rose-300";
    }
  };

  const getStatusStyle = (status?: UserStatus) => {
    return status === "blocked"
      ? "border-red-400/20 bg-red-500/10 text-red-300"
      : "border-emerald-400/20 bg-emerald-500/10 text-emerald-300";
  };

  const isOwnAccount = (user: AdminUser) =>
    Boolean(
      currentUserEmail &&
        user.email?.toLowerCase() === currentUserEmail
    );

  const renderAvatar = (user: AdminUser, size: number) => (
    <div
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-rose-400/20 bg-rose-500/10 font-bold text-rose-300"
      style={{ width: size, height: size }}
    >
      {user.image ? (
        <Image
          src={user.image}
          alt={user.name || "User"}
          fill
          sizes={`${size}px`}
          className="object-cover"
          unoptimized
        />
      ) : (
        user.name?.charAt(0).toUpperCase() || "U"
      )}
    </div>
  );

  const isRoleDialog = dialogAction?.type === "role";
  const isStatusDialog = dialogAction?.type === "status";

  const isMakingAdmin =
    isRoleDialog && dialogAction.value === "admin";

  const isMakingVolunteer =
    isRoleDialog && dialogAction.value === "volunteer";

  const isMakingDonor =
    isRoleDialog && dialogAction.value === "donor";

  const isBlocking =
    isStatusDialog && dialogAction.value === "blocked";



  const dialogTitle = isMakingAdmin
    ? "Make this user an Admin?"
    : isMakingVolunteer
      ? "Make this user a Volunteer?"
      : isMakingDonor
        ? "Change this user to Donor?"
        : isBlocking
          ? "Block this user?"
          : "Unblock this user?";

  const dialogDescription = isMakingAdmin
    ? "This user will receive Admin privileges and will be able to manage users and donation requests."
    : isMakingVolunteer
      ? "This user will receive Volunteer privileges and will be able to access Volunteer features."
      : isMakingDonor
        ? "This user will become a Donor again and regain access to Donor features."
        : isBlocking
          ? "This user will not be able to create new donation requests until the account is unblocked."
          : "This user will regain access to create donation requests.";

  const confirmButtonText = isMakingAdmin
    ? "Yes, Make Admin"
    : isMakingVolunteer
      ? "Yes, Make Volunteer"
      : isMakingDonor
        ? "Yes, Make Donor"
        : isBlocking
          ? "Yes, Block User"
          : "Yes, Unblock User";

  const isDangerAction = isBlocking;
  const isLoadingSelectedUser =
    Boolean(selectedUser) && actionLoading === selectedUser?._id;

  return (
    <div className="min-h-screen space-y-8 bg-[#100910] p-4 text-white sm:p-6 lg:p-8">

      {/* Page Header */}
      <section className="relative overflow-hidden rounded-3xl border border-rose-500/20 bg-linear-to-br from-[#3b101f] via-[#28101d] to-[#160c18] p-6 shadow-2xl shadow-red-950/20 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-rose-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-red-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-rose-300/20 bg-rose-400/10 px-4 py-2 text-sm font-medium text-rose-200 backdrop-blur-md">
              <ShieldCheck size={16} />
              Admin Panel
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              All Users
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-rose-100/70">
              Manage registered users, control account status,
              and assign administrative roles.
            </p>
          </div>

          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-rose-300/20 bg-rose-400/8 text-rose-300 shadow-xl backdrop-blur-xl">
            <Users size={38} strokeWidth={1.5} />
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className={`${glassCard} flex items-center gap-4 p-5`}>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-rose-100/50">Total Users</p>
            <h3 className="mt-1 text-2xl font-bold">
              {loading ? "..." : pagination.total.toLocaleString()}
            </h3>
          </div>
        </div>

        <div className={`${glassCard} flex items-center gap-4 p-5`}>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
            <UserRound size={24} />
          </div>
          <div>
            <p className="text-sm text-rose-100/50">Current Page</p>
            <h3 className="mt-1 text-2xl font-bold">
              {loading ? "..." : users.length}
            </h3>
          </div>
        </div>

        <div className={`${glassCard} flex items-center gap-4 p-5`}>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
            <Crown size={24} />
          </div>
          <div>
            <p className="text-sm text-rose-100/50">Total Pages</p>
            <h3 className="mt-1 text-2xl font-bold">
              {loading ? "..." : pagination.totalPages}
            </h3>
          </div>
        </div>
      </section>

      {/* Search & Filters */}
      <section className={`${glassCard} space-y-5 p-5 sm:p-6`}>
        <div>
          <h2 className="text-lg font-bold text-white">
            Search & Filter Users
          </h2>
          <p className="mt-1 text-sm text-rose-100/50">
            Find users by name, email, role, or account status.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 md:flex-row"
        >
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-100/40"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              placeholder="Search by name or email..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-rose-100/30 focus:border-rose-400/40 focus:ring-2 focus:ring-rose-500/10"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-rose-600 to-red-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-red-950/30 transition hover:from-rose-500 hover:to-red-500"
          >
            <Search size={17} />
            Search
          </button>
        </form>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="roleFilter" className="mb-2 block text-xs font-medium text-rose-100/60">
              Filter by Role
            </label>
            <select
              id="roleFilter"
              value={roleFilter}
              onChange={(event) => handleRoleFilter(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#21121f] px-4 py-3 text-sm text-white outline-none focus:border-rose-400/40"
            >
              <option value="all">All Roles</option>
              <option value="donor">Donor</option>
              <option value="volunteer">Volunteer</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div>
            <label htmlFor="statusFilter" className="mb-2 block text-xs font-medium text-rose-100/60">
              Filter by Status
            </label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(event) => handleStatusFilter(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#21121f] px-4 py-3 text-sm text-white outline-none focus:border-rose-400/40"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <p className="text-xs text-rose-100/40">
            Showing {users.length} of {pagination.total} users
          </p>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-rose-100/70 transition hover:border-rose-400/30 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </section>

      {/* Users Table */}
      <section className={`${glassCard} overflow-hidden`}>
        <div className="border-b border-white/10 p-5 sm:p-6">
          <h2 className="text-lg font-bold text-white">
            Registered Users
          </h2>
          <p className="mt-1 text-sm text-rose-100/50">
            View and manage all BloodLink accounts.
          </p>
        </div>

        {error && (
          <div className="m-5 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <Loader2 className="h-9 w-9 animate-spin text-rose-400" />
            <p className="text-sm text-rose-100/50">
              Loading users...
            </p>
          </div>
        ) : users.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
              <Users size={30} />
            </div>
            <h3 className="text-lg font-semibold text-white">
              No Users Found
            </h3>
            <p className="mt-2 max-w-sm text-sm text-rose-100/50">
              No users match your search or selected filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setRoleFilter("all");
                setStatusFilter("all");
                setPage(1);
                setLoading(true);
              }}
              className="mt-5 rounded-xl border border-rose-400/20 bg-rose-500/10 px-5 py-2.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-237.5 text-left">
                <thead className="border-b border-white/10 bg-white/3">
                  <tr className="text-xs uppercase tracking-wider text-rose-100/50">
                    <th className="px-5 py-4 font-semibold">User</th>
                    <th className="px-5 py-4 font-semibold">Details</th>
                    <th className="px-5 py-4 font-semibold">Role</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Joined</th>
                    <th className="px-5 py-4 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.07]">
                  {users.map((user) => {
                    const role = user.role || "donor";
                    const status = user.status || "active";
                    const ownAccount = isOwnAccount(user);
                    const busy = actionLoading === user._id;

                    return (
                      <tr key={user._id} className="transition hover:bg-white/2.5">
                        <td className="px-5 py-5">
                          <div className="flex items-center gap-3">
                            {renderAvatar(user, 44)}
                            <div className="min-w-0">
                              <p className="max-w-44 truncate text-sm font-semibold text-white">
                                {user.name || "Unnamed User"}
                              </p>
                              <p className="max-w-44 truncate text-xs text-rose-100/40">
                                {user.email}
                              </p>
                              {ownAccount && (
                                <span className="mt-1 inline-block text-[10px] text-amber-300">
                                  Your account
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-5">
                          <div className="space-y-1 text-xs text-rose-100/50">
                            {user.bloodGroup && (
                              <p className="flex items-center gap-1.5">
                                <Droplets size={13} className="text-rose-400" />
                                {user.bloodGroup}
                              </p>
                            )}
                            {(user.district || user.upazila) && (
                              <p className="flex items-center gap-1.5">
                                <MapPin size={13} />
                                {[user.upazila, user.district].filter(Boolean).join(", ")}
                              </p>
                            )}
                            {!user.bloodGroup && !user.district && !user.upazila && "—"}
                          </div>
                        </td>

                        <td className="px-5 py-5">
                          <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getRoleStyle(role)}`}>
                            {role}
                          </span>
                        </td>

                        <td className="px-5 py-5">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(status)}`}>
                            {status === "blocked" ? <Ban size={12} /> : <CheckCircle2 size={12} />}
                            {status}
                          </span>
                        </td>

                        <td className="px-5 py-5">
                          <span className="flex items-center gap-1.5 whitespace-nowrap text-xs text-rose-100/50">
                            <CalendarDays size={13} />
                            {formatDate(user.createdAt)}
                          </span>
                        </td>

                        <td className="px-5 py-5">
                          <div className="flex min-w-44 flex-col items-start gap-2">
                            {role === "donor" && (
                              <>
                                <button
                                  type="button"
                                  disabled={busy || ownAccount}
                                  onClick={() => openRoleDialog(user, "volunteer")}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-400/20 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-300 transition hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <UserRound size={13} />
                                  Make Volunteer
                                </button>

                                <button
                                  type="button"
                                  disabled={busy || ownAccount}
                                  onClick={() => openRoleDialog(user, "admin")}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-400/20 bg-purple-500/10 px-3 py-1.5 text-xs font-semibold text-purple-300 transition hover:bg-purple-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Crown size={13} />
                                  Make Admin
                                </button>
                              </>
                            )}

                            {role === "volunteer" && (
                              <>
                                <button
                                  type="button"
                                  disabled={busy || ownAccount}
                                  onClick={() => openRoleDialog(user, "donor")}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/20 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <UserRound size={13} />
                                  Make Donor
                                </button>

                                <button
                                  type="button"
                                  disabled={busy || ownAccount}
                                  onClick={() => openRoleDialog(user, "admin")}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-400/20 bg-purple-500/10 px-3 py-1.5 text-xs font-semibold text-purple-300 transition hover:bg-purple-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Crown size={13} />
                                  Make Admin
                                </button>
                              </>
                            )}

                            {role === "admin" && (
                              <span className="text-xs text-purple-300/60">
                                Admin account
                              </span>
                            )}

                            <button
                              type="button"
                              disabled={busy || ownAccount}
                              onClick={() => openStatusDialog(user)}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                                status === "blocked"
                                  ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                                  : "border-red-400/20 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                              }`}
                            >
                              {busy ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : status === "blocked" ? (
                                <CheckCircle2 size={13} />
                              ) : (
                                <Ban size={13} />
                              )}
                              {status === "blocked" ? "Unblock" : "Block"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="grid grid-cols-1 gap-4 p-4 lg:hidden">
              {users.map((user) => {
                const role = user.role || "donor";
                const status = user.status || "active";
                const ownAccount = isOwnAccount(user);
                const busy = actionLoading === user._id;

                return (
                  <div key={user._id} className="rounded-2xl border border-white/10 bg-white/2.5 p-4">
                    <div className="flex items-start gap-3">
                      {renderAvatar(user, 48)}
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-white">
                          {user.name || "Unnamed User"}
                        </h3>
                        <p className="mt-1 break-all text-xs text-rose-100/50">
                          {user.email}
                        </p>
                        {ownAccount && (
                          <span className="mt-1 inline-block text-[10px] text-amber-300">
                            Your account
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getRoleStyle(role)}`}>
                        {role}
                      </span>
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(status)}`}>
                        {status}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-rose-100/50">
                      {user.bloodGroup && (
                        <p className="flex items-center gap-2">
                          <Droplets size={14} className="text-rose-400" />
                          {user.bloodGroup}
                        </p>
                      )}
                      {(user.district || user.upazila) && (
                        <p className="flex items-center gap-2">
                          <MapPin size={14} />
                          {[user.upazila, user.district].filter(Boolean).join(", ")}
                        </p>
                      )}
                      <p className="flex items-center gap-2">
                        <CalendarDays size={14} />
                        Joined: {formatDate(user.createdAt)}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                      {role === "donor" && (
                        <>
                          <button
                            type="button"
                            disabled={busy || ownAccount}
                            onClick={() => openRoleDialog(user, "volunteer")}
                            className="rounded-lg border border-blue-400/20 bg-blue-500/10 px-3 py-2 text-xs font-semibold text-blue-300 disabled:opacity-40"
                          >
                            Make Volunteer
                          </button>
                          <button
                            type="button"
                            disabled={busy || ownAccount}
                            onClick={() => openRoleDialog(user, "admin")}
                            className="rounded-lg border border-purple-400/20 bg-purple-500/10 px-3 py-2 text-xs font-semibold text-purple-300 disabled:opacity-40"
                          >
                            Make Admin
                          </button>
                        </>
                      )}

                      {role === "volunteer" && (
                        <>
                          <button
                            type="button"
                            disabled={busy || ownAccount}
                            onClick={() => openRoleDialog(user, "donor")}
                            className="rounded-lg border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 disabled:opacity-40"
                          >
                            Make Donor
                          </button>

                          <button
                            type="button"
                            disabled={busy || ownAccount}
                            onClick={() => openRoleDialog(user, "admin")}
                            className="rounded-lg border border-purple-400/20 bg-purple-500/10 px-3 py-2 text-xs font-semibold text-purple-300 disabled:opacity-40"
                          >
                            Make Admin
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        disabled={busy || ownAccount}
                        onClick={() => openStatusDialog(user)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-40 ${
                          status === "blocked"
                            ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
                            : "border-red-400/20 bg-red-500/10 text-red-300"
                        }`}
                      >
                        {busy ? (
                          <Loader2 size={13} className="inline animate-spin" />
                        ) : status === "blocked" ? (
                          "Unblock User"
                        ) : (
                          "Block User"
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Pagination */}
        {!loading && users.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-rose-100/50">
              Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
              {" "}· Total {pagination.total} users
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setLoading(true);
                  setPage((previous) => previous - 1);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-rose-100/70 transition hover:border-rose-400/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span className="rounded-lg border border-rose-400/20 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-300">
                {page}
              </span>

              <button
                type="button"
                disabled={
                  page >= pagination.totalPages ||
                  pagination.totalPages === 0
                }
                onClick={() => {
                  setLoading(true);
                  setPage((previous) => previous + 1);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-rose-100/70 transition hover:border-rose-400/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* All Actions Confirmation Dialog */}
      {selectedUser && dialogAction && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDialog();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="action-dialog-title"
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-rose-400/20 bg-[#1b101b] p-6 shadow-2xl shadow-black/50"
          >
            <button
              type="button"
              onClick={closeDialog}
              disabled={Boolean(actionLoading)}
              className="absolute right-4 top-4 rounded-lg p-2 text-rose-100/50 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
              aria-label="Close dialog"
            >
              <X size={18} />
            </button>

            <div
              className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${
                isMakingAdmin
                  ? "bg-purple-500/15 text-purple-400"
                  : isMakingVolunteer
                    ? "bg-blue-500/15 text-blue-400"
                    : isMakingDonor
                      ? "bg-rose-500/15 text-rose-400"
                      : isBlocking
                        ? "bg-red-500/15 text-red-400"
                        : "bg-emerald-500/15 text-emerald-400"
              }`}
            >
              {isMakingAdmin ? (
                <Crown size={28} />
              ) : isMakingVolunteer || isMakingDonor ? (
                <UserRound size={28} />
              ) : isBlocking ? (
                <ShieldAlert size={28} />
              ) : (
                <ShieldCheck size={28} />
              )}
            </div>

            <h2
              id="action-dialog-title"
              className="text-xl font-bold text-white"
            >
              {dialogTitle}
            </h2>

            <p className="mt-3 text-sm leading-7 text-rose-100/60">
              Are you sure you want to{" "}
              {isMakingAdmin || isMakingVolunteer
                ? "make"
                : isMakingDonor
                  ? "change the role of"
                  : isBlocking
                    ? "block"
                    : "unblock"}{" "}
              <span className="font-semibold text-white">
                {selectedUser.name || "this user"}
              </span>
              ? {dialogDescription}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeDialog}
                disabled={Boolean(actionLoading)}
                className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-rose-100/70 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDialogConfirm}
                disabled={Boolean(actionLoading)}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  isMakingAdmin
                    ? "bg-linear-to-r from-purple-600 to-violet-600 shadow-lg shadow-purple-950/30 hover:from-purple-500 hover:to-violet-500"
                    : isMakingVolunteer
                      ? "bg-linear-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-950/30 hover:from-blue-500 hover:to-indigo-500"
                      : isMakingDonor
                        ? "bg-linear-to-r from-rose-600 to-pink-600 shadow-lg shadow-rose-950/30 hover:from-rose-500 hover:to-pink-500"
                        : isDangerAction
                          ? "bg-linear-to-r from-red-600 to-rose-600 shadow-lg shadow-red-950/30 hover:from-red-500 hover:to-rose-500"
                          : "bg-linear-to-r from-emerald-600 to-green-600 shadow-lg shadow-emerald-950/30 hover:from-emerald-500 hover:to-green-500"
                }`}
              >
                {isLoadingSelectedUser ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {isMakingAdmin ? (
                      <Crown size={16} />
                    ) : isMakingVolunteer || isMakingDonor ? (
                      <UserRound size={16} />
                    ) : isBlocking ? (
                      <Ban size={16} />
                    ) : (
                      <CheckCircle2 size={16} />
                    )}
                    {confirmButtonText}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
