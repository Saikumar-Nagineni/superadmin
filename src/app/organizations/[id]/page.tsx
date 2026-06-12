"use client";

import React, { use, useState, useMemo } from "react";
import { useDashboard, User, Organization } from "@/context/DashboardContext";
import { Modal } from "@/components/shared/Modal";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import {
  ArrowLeft,
  Search,
  Building2,
  Users,
  Clock,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertTriangle,
  UserPlus,
  Edit,
  Trash2,
  Lock,
  Unlock,
  MoreVertical,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function OrganizationDetailsPage({ params }: PageProps) {
  const { id: orgId } = use(params);
  const {
    organizations,
    users,
    plans,
    addUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    adjustTokenLimit,
  } = useDashboard();

  // Find target organization
  const org = useMemo(() => {
    return organizations.find((o) => o.id === orgId);
  }, [organizations, orgId]);

  // Find plan
  const plan = useMemo(() => {
    return plans.find((p) => p?.id === org?.planId);
  }, [plans, org]);

  // Find users belonging to this organization
  const orgUsers = useMemo(() => {
    return users.filter((u) => u.orgId === orgId);
  }, [users, orgId]);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Bulk Selection State
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  
  // Modals & Menu State
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Forms State
  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    role: "Member" as User["role"],
    status: "active" as User["status"],
  });

  // Token Quota Adjustment State
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [tokenForm, setTokenForm] = useState({
    limitType: "default",
    customLimit: "",
  });

  const handleOpenAdjustToken = () => {
    if (!org) return;
    setTokenForm({
      limitType: org.customTokenLimit ? "custom" : "default",
      customLimit: org.customTokenLimit || plan?.tokenLimit || "",
    });
    setShowTokenModal(true);
  };

  const handleSaveTokenLimit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!org) return;
    const limit = tokenForm.limitType === "default" ? null : tokenForm.customLimit.trim();
    if (tokenForm.limitType === "custom" && !limit) {
      alert("Please specify a custom token limit.");
      return;
    }
    adjustTokenLimit(org.id, limit);
    setShowTokenModal(false);
  };

  // User Stats
  const stats = useMemo(() => {
    const total = orgUsers.length;
    const active = orgUsers.filter((u) => u.status === "active").length;
    const suspended = orgUsers.filter((u) => u.status === "suspended").length;
    const inactive = orgUsers.filter((u) => u.status === "inactive").length;
    return { total, active, suspended, inactive };
  }, [orgUsers]);

  // Filters
  const filteredUsers = useMemo(() => {
    return orgUsers.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter ? user.role === roleFilter : true;
      const matchesStatus = statusFilter ? user.status === statusFilter : true;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [orgUsers, searchTerm, roleFilter, statusFilter]);

  // Pagination
  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredUsers.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredUsers, currentPage]);

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  // Bulk selection operations
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedUserIds(paginatedUsers.map((u) => u.id));
    } else {
      setSelectedUserIds([]);
    }
  };

  const handleSelectUser = (userId: string, checked: boolean) => {
    if (checked) {
      setSelectedUserIds((prev) => [...prev, userId]);
    } else {
      setSelectedUserIds((prev) => prev.filter((id) => id !== userId));
    }
  };

  const handleBulkDelete = () => {
    setShowBulkDeleteConfirm(true);
  };

  const handleConfirmBulkDelete = () => {
    selectedUserIds.forEach((id) => {
      deleteUser(id);
    });
    setSelectedUserIds([]);
  };

  const handleBulkSuspend = () => {
    selectedUserIds.forEach((id) => {
      updateUser(id, { status: "suspended" });
    });
    setSelectedUserIds([]);
  };

  // User Actions
  const handleOpenAddUser = () => {
    setUserForm({
      name: "",
      email: "",
      role: "Member",
      status: "active",
    });
    setShowAddUserModal(true);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.name || !userForm.email) {
      alert("Please enter a name and email.");
      return;
    }
    if (org) {
      // Check limits
      if (orgUsers.length >= org.maxUsers) {
        alert(`User limit reached! The maximum users for this organization plan is ${org.maxUsers}. Please upgrade the organization plan first.`);
        return;
      }

      addUser({
        orgId: org.id,
        orgName: org.name,
        name: userForm.name,
        email: userForm.email,
        role: userForm.role,
        status: userForm.status,
      });
      setShowAddUserModal(false);
    }
  };

  const handleOpenEditUser = (user: User) => {
    setSelectedUser(user);
    setUserForm({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    });
    setShowEditUserModal(true);
    setActiveMenuId(null);
  };

  const handleSaveEditUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUser) {
      updateUser(selectedUser.id, {
        name: userForm.name,
        email: userForm.email,
        role: userForm.role,
        status: userForm.status,
      });
      setShowEditUserModal(false);
    }
  };

  const handleOpenDeleteUser = (user: User) => {
    setSelectedUser(user);
    setShowDeleteConfirm(true);
    setActiveMenuId(null);
  };

  const handleConfirmDeleteUser = () => {
    if (selectedUser) {
      deleteUser(selectedUser.id);
      setSelectedUser(null);
    }
  };

  if (!org) {
    return (
      <div className="text-center py-16 space-y-4">
        <h2 className="text-lg font-bold text-slate-800">Organization Not Found</h2>
        <p className="text-xs text-slate-500">The requested tenant ID could not be loaded.</p>
        <Link
          href="/organizations"
          className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700 text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Organizations
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back navigation & Page title */}
      <div className="flex items-center justify-between">
        <div className="space-y-1 text-left">
          <Link
            href="/organizations"
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-indigo-600 text-xs font-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Organizations
          </Link>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2 mt-2">
            <Building2 className="w-5 h-5 text-indigo-600" /> {org.name}
          </h1>
        </div>
        <button
          onClick={handleOpenAddUser}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3.5 py-2 text-xs font-semibold shadow-sm transition-all"
        >
          <UserPlus className="w-4 h-4" /> Add Member
        </button>
      </div>

      {/* Organization Details Summary Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200/70 p-5 card-shadow flex flex-col justify-between md:col-span-2">
          <div>
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tenant Profile Summary</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4 text-xs">
              <div className="text-left leading-tight">
                <span className="text-slate-400">Account Email:</span>
                <p className="font-semibold text-slate-700 mt-1 truncate">{org.email}</p>
              </div>
              <div className="text-left leading-tight">
                <span className="text-slate-400">Owner Name:</span>
                <p className="font-semibold text-slate-700 mt-1">{org.adminName}</p>
              </div>
              <div className="text-left leading-tight">
                <span className="text-slate-400">Owner Email:</span>
                <p className="font-semibold text-slate-700 mt-1 truncate">{org.adminEmail}</p>
              </div>
              <div className="text-left leading-tight">
                <span className="text-slate-400">Plan Category:</span>
                <p className="font-bold text-indigo-600 mt-1">{plan?.name}</p>
              </div>
              <div className="text-left leading-tight">
                <span className="text-slate-400">License Limit:</span>
                <p className="font-semibold text-slate-700 mt-1">{org.userCount} / {org.maxUsers} Users</p>
              </div>
              <div className="text-left leading-tight">
                <span className="text-slate-400">AI Token Limit:</span>
                <div className="flex items-center gap-1 mt-1 font-medium text-left">
                  {org.customTokenLimit ? (
                    <>
                      <span className="font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-1 py-0.5 rounded flex items-center gap-0.5 text-3xs">
                        <Sparkles className="w-2.5 h-2.5 text-indigo-500" /> {org.customTokenLimit}
                      </span>
                      <span className="text-4xs bg-amber-50 text-amber-700 border border-amber-200 px-1 py-0.5 rounded font-bold uppercase tracking-wider">Custom</span>
                    </>
                  ) : (
                    <span className="font-semibold text-slate-700">{plan?.tokenLimit || "N/A"}</span>
                  )}
                  <button
                    onClick={handleOpenAdjustToken}
                    className="text-4xs text-indigo-600 hover:text-indigo-800 font-bold underline cursor-pointer ml-1.5 focus:outline-none"
                  >
                    Adjust
                  </button>
                </div>
              </div>
              <div className="text-left leading-tight">
                <span className="text-slate-400">Account Status:</span>
                <p className="mt-1">
                  <span className={`px-2 py-0.5 rounded-full text-4xs font-bold capitalize border ${
                    org.status === "active" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"
                  }`}>
                    {org.status}
                  </span>
                </p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-slate-100 pt-4 mt-4 flex items-center justify-between text-3xs text-slate-400">
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Registered: {org.createdAt.split("T")[0]}</span>
            <span>
              {org.trialStatus === "paid" ? (
                <span className="text-emerald-600 font-semibold bg-emerald-50 px-2 py-1 rounded">Paid Subscription Ends: {org.subscriptionEndDate?.split("T")[0]}</span>
              ) : (
                <span className="text-amber-600 font-semibold bg-amber-50 px-2 py-1 rounded">Free Trial Ends: {org.trialEndDate.split("T")[0]}</span>
              )}
            </span>
          </div>
        </div>

        {/* Small Statistics Widget */}
        <div className="bg-white rounded-xl border border-slate-200/70 p-5 card-shadow flex flex-col justify-between">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">User Allocations</h3>
          
          <div className="grid grid-cols-2 gap-3.5 my-4">
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-left">
              <span className="text-3xs text-slate-400 font-medium">Total Users</span>
              <p className="text-lg font-bold text-slate-800 mt-0.5">{stats.total}</p>
            </div>
            <div className="bg-emerald-50/40 p-2.5 rounded-lg border border-emerald-100/50 text-left">
              <span className="text-3xs text-emerald-500 font-medium">Active Users</span>
              <p className="text-lg font-bold text-emerald-700 mt-0.5">{stats.active}</p>
            </div>
            <div className="bg-rose-50/40 p-2.5 rounded-lg border border-rose-100/50 text-left">
              <span className="text-3xs text-rose-500 font-medium">Suspended</span>
              <p className="text-lg font-bold text-rose-700 mt-0.5">{stats.suspended}</p>
            </div>
            <div className="bg-amber-50/40 p-2.5 rounded-lg border border-amber-100/50 text-left">
              <span className="text-3xs text-amber-500 font-medium">Inactive</span>
              <p className="text-lg font-bold text-amber-700 mt-0.5">{stats.inactive}</p>
            </div>
          </div>

          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden flex">
            <div className="bg-emerald-500 h-full" style={{ width: `${(stats.active / (stats.total || 1)) * 100}%` }} title="Active" />
            <div className="bg-rose-500 h-full" style={{ width: `${(stats.suspended / (stats.total || 1)) * 100}%` }} title="Suspended" />
            <div className="bg-amber-500 h-full" style={{ width: `${(stats.inactive / (stats.total || 1)) * 100}%` }} title="Inactive" />
          </div>
        </div>
      </div>

      {/* Users Filters & Actions Area */}
      <div className="bg-white rounded-xl border border-slate-200/70 p-4 card-shadow space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
            <Users className="w-4.5 h-4.5 text-indigo-500" /> Organization Users
          </h2>
          
          {/* Bulk Action Controls */}
          {selectedUserIds.length > 0 && (
            <div className="flex items-center gap-2 bg-indigo-50/50 border border-indigo-100 rounded-lg px-2 py-1 animate-slide-down">
              <span className="text-4xs text-indigo-700 font-semibold">{selectedUserIds.length} Selected</span>
              <div className="h-4 w-px bg-indigo-200" />
              <button
                onClick={handleBulkSuspend}
                className="text-4xs text-indigo-600 hover:text-indigo-800 font-bold"
              >
                Bulk Suspend
              </button>
              <button
                onClick={handleBulkDelete}
                className="text-4xs text-rose-600 hover:text-rose-800 font-bold ml-1.5"
              >
                Bulk Delete
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search users by name/email..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          >
            <option value="">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Member">Member</option>
            <option value="Viewer">Viewer</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-slate-200/70 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-xs font-semibold text-slate-500 select-none">
                <th className="px-5 py-4 w-12">
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={paginatedUsers.length > 0 && paginatedUsers.every((u) => selectedUserIds.includes(u.id))}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500/20 w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="px-5 py-4">User Name</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Account Status</th>
                <th className="px-5 py-4">Last Login</th>
                <th className="px-5 py-4">Created Date</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="w-8 h-8 text-slate-300" />
                      <p className="font-medium">No users found under this organization.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4.5 w-12">
                      <input
                        type="checkbox"
                        checked={selectedUserIds.includes(user.id)}
                        onChange={(e) => handleSelectUser(user.id, e.target.checked)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500/20 w-4 h-4 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-4.5">
                      <div className="text-left">
                        <p className="font-semibold text-slate-800">{user.name}</p>
                        <span className="text-4xs text-slate-400 mt-0.5 block">{user.email}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4.5 font-medium text-slate-700">
                      {user.role}
                    </td>
                    <td className="px-5 py-4.5">
                      <span className={`px-2 py-0.5 rounded-full text-3xs font-semibold capitalize border ${
                        user.status === "active"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                          : user.status === "inactive"
                          ? "bg-slate-100 text-slate-600 border-slate-200"
                          : "bg-rose-50 text-rose-700 border-rose-100"
                      }`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-5 py-4.5 text-slate-500">
                      {user.lastLogin ? user.lastLogin.replace("T", " ").split(".")[0].slice(0, 16) : "Never"}
                    </td>
                    <td className="px-5 py-4.5 text-slate-400">
                      {user.createdAt.split("T")[0]}
                    </td>
                    <td className="px-5 py-4.5 text-right relative">
                      <div className="inline-block text-left">
                        <button
                          onClick={() => setActiveMenuId(activeMenuId === user.id ? null : user.id)}
                          className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                        >
                          <MoreVertical className="w-4.5 h-4.5" />
                        </button>

                        {/* Dropdown Menu */}
                        {activeMenuId === user.id && (
                          <div className="absolute right-0 top-8 w-40 bg-white border border-slate-200 rounded-lg shadow-xl z-50 p-1 animate-slide-down">
                            <button
                              onClick={() => handleOpenEditUser(user)}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-left"
                            >
                              <Edit className="w-3.5 h-3.5 text-slate-400" /> Edit Profile
                            </button>
                            <button
                              onClick={() => {
                                toggleUserStatus(user.id);
                                setActiveMenuId(null);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-left"
                            >
                              {user.status === "active" ? (
                                <>
                                  <Lock className="w-3.5 h-3.5 text-rose-500" /> Suspend User
                                </>
                              ) : (
                                <>
                                  <Unlock className="w-3.5 h-3.5 text-emerald-500" /> Activate User
                                </>
                              )}
                            </button>
                            <div className="w-full h-px bg-slate-100 my-1" />
                            <button
                              onClick={() => handleOpenDeleteUser(user)}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-rose-600 rounded-lg hover:bg-rose-50 transition-colors text-left"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete User
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 bg-slate-50/75 border-t border-slate-200">
            <span className="text-3xs font-medium text-slate-500">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length} users
            </span>
            <div className="flex gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 rounded-lg text-3xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 rounded-lg text-3xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: Add User */}
      <Modal isOpen={showAddUserModal} onClose={() => setShowAddUserModal(false)} title="Add User Profile">
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">User Full Name *</label>
              <input
                type="text"
                required
                value={userForm.name}
                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                placeholder="Jane Doe"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Email Address *</label>
              <input
                type="email"
                required
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                placeholder="jane@acme.com"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Platform Role</label>
              <select
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value as any })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                <option value="Admin">Admin</option>
                <option value="Member">Member</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Initial User Status</label>
              <select
                value={userForm.status}
                onChange={(e) => setUserForm({ ...userForm, status: e.target.value as any })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowAddUserModal(false)}
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold focus:outline-none transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm focus:outline-none transition-colors"
            >
              Add User
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Edit User */}
      <Modal isOpen={showEditUserModal} onClose={() => setShowEditUserModal(false)} title="Edit User Details">
        <form onSubmit={handleSaveEditUser} className="space-y-4">
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">User Full Name</label>
              <input
                type="text"
                required
                value={userForm.name}
                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                required
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Platform Role</label>
              <select
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value as any })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                <option value="Admin">Admin</option>
                <option value="Member">Member</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">User Status</label>
              <select
                value={userForm.status}
                onChange={(e) => setUserForm({ ...userForm, status: e.target.value as any })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowEditUserModal(false)}
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold focus:outline-none transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm focus:outline-none transition-colors"
            >
              Save Profile
            </button>
          </div>
        </form>
      </Modal>

      {/* CONFIRM: Delete Single User */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleConfirmDeleteUser}
        title="Delete User"
        description={`Are you sure you want to permanently delete '${selectedUser?.name}'? This user will lose access to organization resources immediately.`}
        confirmText="Confirm Delete"
        type="danger"
      />

      {/* CONFIRM: Bulk Delete Users */}
      <ConfirmDialog
        isOpen={showBulkDeleteConfirm}
        onClose={() => setShowBulkDeleteConfirm(false)}
        onConfirm={handleConfirmBulkDelete}
        title="Delete Selected Users"
        description={`Are you sure you want to permanently delete the ${selectedUserIds.length} selected users? This will remove all their profiles and access credentials immediately.`}
        confirmText="Bulk Delete Users"
        type="danger"
      />

      {/* MODAL: Adjust Token Limit */}
      <Modal isOpen={showTokenModal} onClose={() => setShowTokenModal(false)} title={`Adjust AI Token Limit: ${org.name}`}>
        <form onSubmit={handleSaveTokenLimit} className="space-y-4">
          <div className="space-y-4">
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200/60 text-xs text-left leading-normal space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Organization Name:</span>
                <span className="font-bold text-slate-800">{org.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Active Subscription Plan:</span>
                <span className="font-bold text-indigo-600">{plan?.name || "Unknown"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Plan Default Quota:</span>
                <span className="font-semibold text-slate-700">{plan?.tokenLimit || "N/A"}</span>
              </div>
            </div>

            <div className="space-y-2 text-left">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Quota Configuration Mode</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTokenForm({ ...tokenForm, limitType: "default" })}
                  className={`p-3 border rounded-lg flex flex-col items-center justify-center gap-1 transition-all ${
                    tokenForm.limitType === "default"
                      ? "border-indigo-600 bg-indigo-50/40 text-indigo-700 shadow-sm"
                      : "border-slate-200 hover:bg-slate-50 text-slate-500"
                  }`}
                >
                  <span className="text-xs font-bold">Plan Default</span>
                  <span className="text-4xs opacity-80">Use standard quota allocation</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTokenForm({ ...tokenForm, limitType: "custom" })}
                  className={`p-3 border rounded-lg flex flex-col items-center justify-center gap-1 transition-all ${
                    tokenForm.limitType === "custom"
                      ? "border-indigo-600 bg-indigo-50/40 text-indigo-700 shadow-sm"
                      : "border-slate-200 hover:bg-slate-50 text-slate-500"
                  }`}
                >
                  <span className="text-xs font-bold">Custom Override</span>
                  <span className="text-4xs opacity-80">Specify custom token quota</span>
                </button>
              </div>
            </div>

            {tokenForm.limitType === "custom" && (
              <div className="space-y-3.5 text-left border-t border-slate-100 pt-3.5 animate-slide-down">
                <div className="space-y-1">
                  <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Custom Token Limit Value</label>
                  <input
                    type="text"
                    required
                    value={tokenForm.customLimit}
                    onChange={(e) => setTokenForm({ ...tokenForm, customLimit: e.target.value })}
                    placeholder="e.g. 750K, 1.5M, 10M"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-4xs font-bold text-slate-400 uppercase tracking-wider">Quick Select Quotas</label>
                  <div className="flex flex-wrap gap-1.5">
                    {["100K", "250K", "500K", "750K", "1M", "2M", "5M", "10M"].map((quota) => (
                      <button
                        key={quota}
                        type="button"
                        onClick={() => setTokenForm({ ...tokenForm, customLimit: quota })}
                        className={`px-2 py-1 border rounded text-3xs font-medium transition-all ${
                          tokenForm.customLimit === quota
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        {quota}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowTokenModal(false)}
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold focus:outline-none transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm focus:outline-none transition-colors"
            >
              Save Quota Override
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
