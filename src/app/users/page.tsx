"use client";

import React, { useState, useMemo } from "react";
import { useDashboard, User } from "@/context/DashboardContext";
import { Modal } from "@/components/shared/Modal";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import {
  Search,
  Users,
  Building2,
  Lock,
  Unlock,
  Trash2,
  Edit,
  SlidersHorizontal,
  MoreVertical,
} from "lucide-react";

export default function GlobalUsersPage() {
  const {
    users,
    organizations,
    updateUser,
    deleteUser,
    toggleUserStatus,
  } = useDashboard();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrg, setSelectedOrg] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Edit Form State
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    role: "Member" as User["role"],
    status: "active" as User["status"],
  });

  // Filters
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesOrg = selectedOrg ? user.orgId === selectedOrg : true;
      const matchesRole = selectedRole ? user.role === selectedRole : true;
      const matchesStatus = selectedStatus ? user.status === selectedStatus : true;

      return matchesSearch && matchesOrg && matchesRole && matchesStatus;
    });
  }, [users, searchTerm, selectedOrg, selectedRole, selectedStatus]);

  // Pagination
  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredUsers.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredUsers, currentPage]);

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  // Actions
  const handleOpenEdit = (user: User) => {
    setSelectedUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    });
    setShowEditModal(true);
    setActiveMenuId(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUser) {
      updateUser(selectedUser.id, {
        name: editForm.name,
        email: editForm.email,
        role: editForm.role,
        status: editForm.status,
      });
      setShowEditModal(false);
    }
  };

  const handleOpenDelete = (user: User) => {
    setSelectedUser(user);
    setShowDeleteConfirm(true);
    setActiveMenuId(null);
  };

  const handleConfirmDelete = () => {
    if (selectedUser) {
      deleteUser(selectedUser.id);
      setSelectedUser(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">Users Directory</h1>
        <p className="text-3xs text-slate-500 mt-1">Global directory of all workspace administrators and platform users.</p>
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-xl border border-slate-200/70 p-4 card-shadow space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-semibold text-slate-700">Filters & Search</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Search Input */}
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by user name or email..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Org Filter */}
          <select
            value={selectedOrg}
            onChange={(e) => {
              setSelectedOrg(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          >
            <option value="">All Organizations</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </select>

          {/* Role Filter */}
          <select
            value={selectedRole}
            onChange={(e) => {
              setSelectedRole(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          >
            <option value="">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Member">Member</option>
            <option value="Viewer">Viewer</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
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

      {/* Users Data Table */}
      <div className="bg-white rounded-xl border border-slate-200/70 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-xs font-semibold text-slate-500 select-none">
                <th className="px-5 py-4">Full Name</th>
                <th className="px-5 py-4">Organization</th>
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
                      <p className="font-medium">No users found under directories.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-5 py-4.5">
                      <div className="text-left">
                        <p className="font-semibold text-slate-800">{user.name}</p>
                        <span className="text-4xs text-slate-400 mt-0.5 block">{user.email}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4.5">
                      <span className="flex items-center gap-1.5 font-medium text-slate-700">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {user.orgName}
                      </span>
                    </td>
                    <td className="px-5 py-4.5 font-semibold text-slate-700">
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
                              onClick={() => handleOpenEdit(user)}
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
                              onClick={() => handleOpenDelete(user)}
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

        {/* Pagination */}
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

      {/* MODAL: Edit User */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit User Profile">
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">User Full Name</label>
              <input
                type="text"
                required
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                required
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Platform Role</label>
              <select
                value={editForm.role}
                onChange={(e) => setEditForm({ ...editForm, role: e.target.value as any })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                <option value="Admin">Admin</option>
                <option value="Member">Member</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Account Status</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value as any })}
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
              onClick={() => setShowEditModal(false)}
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

      {/* CONFIRMATION DIALOG */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleConfirmDelete}
        title="Delete User"
        description={`Are you sure you want to permanently delete '${selectedUser?.name}'? This user will lose access to organization resources immediately.`}
        confirmText="Confirm Delete"
        type="danger"
      />
    </div>
  );
}
