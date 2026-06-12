"use client";

import React, { useState, useMemo } from "react";
import { useDashboard, Organization, Plan } from "@/context/DashboardContext";
import { Modal } from "@/components/shared/Modal";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Plus,
  ArrowUpDown,
  Building2,
  Calendar,
  Layers,
  Clock,
  Sparkles,
  User,
  Trash2,
  Eye,
  Edit,
  UserCheck,
  UserX,
  Zap,
} from "lucide-react";
import Link from "next/link";

export default function OrganizationsPage() {
  const {
    organizations,
    plans,
    addOrganization,
    updateOrganization,
    deleteOrganization,
    extendTrial,
    upgradePlan,
    toggleOrgStatus,
    adjustTokenLimit,
  } = useDashboard();

  // Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedTrial, setSelectedTrial] = useState("");
  const [sortField, setSortField] = useState<keyof Organization>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Modal Controls
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Selection States
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Form States
  const [addForm, setAddForm] = useState({
    name: "",
    email: "",
    adminName: "",
    adminEmail: "",
    planId: "plan-free",
    trialPeriodDays: 14,
    maxUsers: 5,
    status: "active" as "active" | "suspended",
    trialStatus: "trial" as Organization["trialStatus"],
  });

  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    adminName: "",
    adminEmail: "",
    maxUsers: 5,
    status: "active" as "active" | "suspended",
  });

  const [extendForm, setExtendForm] = useState({
    extensionDays: 14,
    reason: "",
  });

  const [upgradePlanId, setUpgradePlanId] = useState("");
  const [tokenForm, setTokenForm] = useState({
    limitType: "default",
    customLimit: "",
  });

  // Sort and Filter computations
  const filteredOrgs = useMemo(() => {
    return organizations
      .filter((org) => {
        const matchesSearch =
          org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          org.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          org.adminName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          org.adminEmail.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesPlan = selectedPlan ? org.planId === selectedPlan : true;
        const matchesStatus = selectedStatus ? org.status === selectedStatus : true;
        const matchesTrial = selectedTrial ? org.trialStatus === selectedTrial : true;

        return matchesSearch && matchesPlan && matchesStatus && matchesTrial;
      })
      .sort((a, b) => {
        let valueA = a[sortField];
        let valueB = b[sortField];

        if (typeof valueA === "string" && typeof valueB === "string") {
          return sortDirection === "asc"
            ? valueA.localeCompare(valueB)
            : valueB.localeCompare(valueA);
        }

        // Numbers/Null values
        if (valueA === null || valueA === undefined) valueA = 0;
        if (valueB === null || valueB === undefined) valueB = 0;

        return sortDirection === "asc"
          ? (valueA as number) - (valueB as number)
          : (valueB as number) - (valueA as number);
      });
  }, [organizations, searchTerm, selectedPlan, selectedStatus, selectedTrial, sortField, sortDirection]);

  // Pagination
  const paginatedOrgs = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredOrgs.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredOrgs, currentPage]);

  const totalPages = Math.ceil(filteredOrgs.length / itemsPerPage);

  const handleSort = (field: keyof Organization) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
    setCurrentPage(1);
  };

  // Trial Extension Live Auto Calculation
  const newTrialExpiryDate = useMemo(() => {
    if (!selectedOrg) return "";
    const date = new Date(selectedOrg.trialEndDate);
    date.setDate(date.getDate() + Number(extendForm.extensionDays));
    return date.toISOString().split("T")[0];
  }, [selectedOrg, extendForm.extensionDays]);

  // Actions handlers
  const handleOpenAdd = () => {
    setAddForm({
      name: "",
      email: "",
      adminName: "",
      adminEmail: "",
      planId: plans[0]?.id || "plan-free",
      trialPeriodDays: 14,
      maxUsers: 5,
      status: "active",
      trialStatus: "trial",
    });
    setShowAddModal(true);
  };

  const handleCreateOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.name || !addForm.email || !addForm.adminName || !addForm.adminEmail) {
      alert("Please fill in all required fields.");
      return;
    }
    
    addOrganization({
      name: addForm.name,
      email: addForm.email,
      adminName: addForm.adminName,
      adminEmail: addForm.adminEmail,
      planId: addForm.planId,
      maxUsers: Number(addForm.maxUsers),
      status: addForm.status,
      trialStatus: addForm.trialStatus,
      trialDurationDays: Number(addForm.trialPeriodDays),
    });
    
    setShowAddModal(false);
  };

  const handleOpenEdit = (org: Organization) => {
    setSelectedOrg(org);
    setEditForm({
      name: org.name,
      email: org.email,
      adminName: org.adminName,
      adminEmail: org.adminEmail,
      maxUsers: org.maxUsers,
      status: org.status,
    });
    setShowEditModal(true);
    setActiveMenuId(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOrg) {
      updateOrganization(selectedOrg.id, {
        name: editForm.name,
        email: editForm.email,
        adminName: editForm.adminName,
        adminEmail: editForm.adminEmail,
        maxUsers: Number(editForm.maxUsers),
        status: editForm.status,
      });
      setShowEditModal(false);
    }
  };

  const handleOpenExtend = (org: Organization) => {
    setSelectedOrg(org);
    setExtendForm({
      extensionDays: 14,
      reason: "",
    });
    setShowExtendModal(true);
    setActiveMenuId(null);
  };

  const handleSaveExtension = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOrg) {
      if (!extendForm.reason.trim()) {
        alert("Please provide a reason for the trial extension.");
        return;
      }
      extendTrial(selectedOrg.id, Number(extendForm.extensionDays), extendForm.reason);
      setShowExtendModal(false);
    }
  };

  const handleOpenUpgrade = (org: Organization) => {
    setSelectedOrg(org);
    setUpgradePlanId(org.planId);
    setShowUpgradeModal(true);
    setActiveMenuId(null);
  };

  const handleSaveUpgrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOrg && upgradePlanId) {
      upgradePlan(selectedOrg.id, upgradePlanId);
      setShowUpgradeModal(false);
    }
  };

  const handleOpenAdjustToken = (org: Organization) => {
    setSelectedOrg(org);
    const plan = plans.find((p) => p.id === org.planId);
    setTokenForm({
      limitType: org.customTokenLimit ? "custom" : "default",
      customLimit: org.customTokenLimit || plan?.tokenLimit || "",
    });
    setShowTokenModal(true);
    setActiveMenuId(null);
  };

  const handleSaveTokenLimit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOrg) {
      const limit = tokenForm.limitType === "default" ? null : tokenForm.customLimit.trim();
      if (tokenForm.limitType === "custom" && !limit) {
        alert("Please specify a custom token limit.");
        return;
      }
      adjustTokenLimit(selectedOrg.id, limit);
      setShowTokenModal(false);
    }
  };

  const handleOpenDelete = (org: Organization) => {
    setSelectedOrg(org);
    setShowDeleteConfirm(true);
    setActiveMenuId(null);
  };

  const handleConfirmDelete = () => {
    if (selectedOrg) {
      deleteOrganization(selectedOrg.id);
      setSelectedOrg(null);
    }
  };

  const getPlanBadgeStyle = (planId: string) => {
    if (planId === "plan-enterprise") return "bg-violet-50 text-violet-700 border-violet-100";
    if (planId === "plan-pro") return "bg-indigo-50 text-indigo-700 border-indigo-100";
    return "bg-slate-50 text-slate-700 border-slate-100";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Organizations</h1>
          <p className="text-3xs text-slate-500 mt-1">Manage tenant metadata, licensing levels, and billing state.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3.5 py-2 text-xs font-semibold shadow-sm transition-all hover:translate-y-[-1px]"
        >
          <Plus className="w-4 h-4" /> Add Organization
        </button>
      </div>

      {/* Filters Panel */}
      <div className="bg-white rounded-xl border border-slate-200/70 p-4 card-shadow space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-semibold text-slate-700">Filters & Search</span>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search organizations..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Plan Filter */}
          <select
            value={selectedPlan}
            onChange={(e) => {
              setSelectedPlan(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          >
            <option value="">All Subscription Plans</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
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
            <option value="suspended">Suspended</option>
          </select>

          {/* Trial Status Filter */}
          <select
            value={selectedTrial}
            onChange={(e) => {
              setSelectedTrial(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          >
            <option value="">All Trial Statuses</option>
            <option value="trial">Free Trial</option>
            <option value="expired">Trial Expired</option>
            <option value="paid">Paid Customer</option>
          </select>

          {/* Reset Filters */}
          <button
            onClick={() => {
              setSearchTerm("");
              setSelectedPlan("");
              setSelectedStatus("");
              setSelectedTrial("");
              setCurrentPage(1);
            }}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-lg text-xs font-semibold focus:outline-none transition-colors"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Organizations Table Card */}
      <div className="bg-white rounded-xl border border-slate-200/70 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-xs font-semibold text-slate-500 select-none">
                <th className="px-5 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort("name")}>
                  <div className="flex items-center gap-1.5">
                    Organization <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th className="px-5 py-4">Current Plan</th>
                <th className="px-5 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort("userCount")}>
                  <div className="flex items-center gap-1.5">
                    Users <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th className="px-5 py-4">Trial Status</th>
                <th className="px-5 py-4">Limits Expiry</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort("createdAt")}>
                  <div className="flex items-center gap-1.5">
                    Created Date <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
              {paginatedOrgs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <Building2 className="w-8 h-8 text-slate-300" />
                      <p className="font-medium">No organizations found matching search criteria.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedOrgs.map((org) => {
                  const plan = plans.find((p) => p.id === org.planId);
                  return (
                    <tr key={org.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-5 py-4.5">
                        <div className="text-left">
                          <Link href={`/organizations/${org.id}`} className="font-semibold text-slate-800 hover:text-indigo-600 transition-colors block leading-tight">
                            {org.name}
                          </Link>
                          <span className="text-4xs text-slate-400 mt-0.5 block">{org.email}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4.5 text-left">
                        <div>
                          <span className={`px-2.5 py-0.5 border rounded-full text-3xs font-medium ${getPlanBadgeStyle(org.planId)}`}>
                            {plan ? plan.name : "Unknown"}
                          </span>
                          <div className="mt-1 flex items-center gap-1 text-4xs text-slate-500 font-medium">
                            <Sparkles className="w-3 h-3 text-indigo-500" />
                            <span>Quota:</span>
                            {org.customTokenLimit ? (
                              <span className="text-indigo-600 font-bold bg-indigo-50 px-1 py-0.5 rounded border border-indigo-100">
                                {org.customTokenLimit} (Custom)
                              </span>
                            ) : (
                              <span>{plan?.tokenLimit || "N/A"}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4.5 font-medium text-slate-800">
                        {org.userCount} / {org.maxUsers}
                      </td>
                      <td className="px-5 py-4.5">
                        <span className={`px-2 py-0.5 rounded-full text-3xs font-semibold capitalize border ${
                          org.trialStatus === "paid"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : org.trialStatus === "trial"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}>
                          {org.trialStatus === "paid" ? "Paid Client" : org.trialStatus === "trial" ? "Free Trial" : "Expired"}
                        </span>
                      </td>
                      <td className="px-5 py-4.5 font-medium">
                        {org.trialStatus === "paid" ? (
                          <div className="flex flex-col text-left leading-tight">
                            <span className="text-slate-700">Sub Ends:</span>
                            <span className="text-4xs text-slate-400 mt-0.5">
                              {org.subscriptionEndDate ? org.subscriptionEndDate.split("T")[0] : "N/A"}
                            </span>
                          </div>
                        ) : (
                          <div className="flex flex-col text-left leading-tight">
                            <span className="text-slate-700">Trial Ends:</span>
                            <span className="text-4xs text-slate-400 mt-0.5">{org.trialEndDate.split("T")[0]}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4.5">
                        <span className={`px-2 py-0.5 rounded-full text-3xs font-semibold capitalize border ${
                          org.status === "active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                            : "bg-rose-50 text-rose-700 border-rose-100"
                        }`}>
                          {org.status}
                        </span>
                      </td>
                      <td className="px-5 py-4.5 text-slate-400">
                        {org.createdAt.split("T")[0]}
                      </td>
                      <td className="px-5 py-4.5 text-right relative">
                        <div className="inline-block text-left">
                          <button
                            onClick={() => setActiveMenuId(activeMenuId === org.id ? null : org.id)}
                            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                          >
                            <MoreVertical className="w-4.5 h-4.5" />
                          </button>

                          {/* Actions Dropdown Popup */}
                          {activeMenuId === org.id && (
                            <div className="absolute right-0 top-8 w-44 bg-white border border-slate-200 rounded-lg shadow-xl z-50 p-1 animate-slide-down">
                              <Link
                                href={`/organizations/${org.id}`}
                                className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-left"
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-400" /> View Details
                              </Link>
                              <button
                                onClick={() => handleOpenEdit(org)}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-left"
                              >
                                <Edit className="w-3.5 h-3.5 text-slate-400" /> Edit Organization
                              </button>
                              <button
                                onClick={() => {
                                  toggleOrgStatus(org.id);
                                  setActiveMenuId(null);
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-left"
                              >
                                {org.status === "active" ? (
                                  <>
                                    <UserX className="w-3.5 h-3.5 text-rose-500" /> Suspend Org
                                  </>
                                ) : (
                                  <>
                                    <UserCheck className="w-3.5 h-3.5 text-emerald-500" /> Activate Org
                                  </>
                                )}
                              </button>
                              
                              {org.trialStatus === "trial" && (
                                <button
                                  onClick={() => handleOpenExtend(org)}
                                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-left"
                                >
                                  <Clock className="w-3.5 h-3.5 text-amber-500" /> Extend Trial
                                </button>
                              )}

                              <button
                                onClick={() => handleOpenUpgrade(org)}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-left"
                              >
                                <Zap className="w-3.5 h-3.5 text-violet-500" /> Upgrade Plan
                              </button>

                              <button
                                onClick={() => handleOpenAdjustToken(org)}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-left"
                              >
                                <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Adjust Token Limit
                              </button>

                              <div className="w-full h-px bg-slate-100 my-1" />
                              <button
                                onClick={() => handleOpenDelete(org)}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-rose-600 rounded-lg hover:bg-rose-50 transition-colors text-left"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Delete Org
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 bg-slate-50/75 border-t border-slate-200">
            <span className="text-3xs font-medium text-slate-500">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, filteredOrgs.length)} of {filteredOrgs.length} organizations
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

      {/* MODAL: Add Organization */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Organization" size="lg">
        <form onSubmit={handleCreateOrg} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Organization Name *</label>
              <input
                type="text"
                required
                value={addForm.name}
                onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                placeholder="Acme Inc."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Billing Email *</label>
              <input
                type="email"
                required
                value={addForm.email}
                onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                placeholder="billing@acme.com"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Admin Full Name *</label>
              <input
                type="text"
                required
                value={addForm.adminName}
                onChange={(e) => setAddForm({ ...addForm, adminName: e.target.value })}
                placeholder="John Doe"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Admin Email Address *</label>
              <input
                type="email"
                required
                value={addForm.adminEmail}
                onChange={(e) => setAddForm({ ...addForm, adminEmail: e.target.value })}
                placeholder="admin@acme.com"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Select Subscription Plan</label>
              <select
                value={addForm.planId}
                onChange={(e) => {
                  const p = plans.find((p) => p.id === e.target.value);
                  setAddForm({
                    ...addForm,
                    planId: e.target.value,
                    maxUsers: p ? p.maxUsers : 5,
                    trialStatus: e.target.value === "plan-free" ? "trial" : "paid",
                  });
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Max User Limit</label>
              <input
                type="number"
                value={addForm.maxUsers}
                onChange={(e) => setAddForm({ ...addForm, maxUsers: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            {addForm.planId === "plan-free" && (
              <div className="space-y-1">
                <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Trial Duration (Days)</label>
                <input
                  type="number"
                  value={addForm.trialPeriodDays}
                  onChange={(e) => setAddForm({ ...addForm, trialPeriodDays: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            )}
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Initial Account Status</label>
              <select
                value={addForm.status}
                onChange={(e) => setAddForm({ ...addForm, status: e.target.value as any })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold focus:outline-none transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm focus:outline-none transition-colors"
            >
              Create Organization
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Edit Organization */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title={`Edit Organization: ${selectedOrg?.name}`}>
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Organization Name</label>
              <input
                type="text"
                required
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Billing Email</label>
              <input
                type="email"
                required
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Admin Full Name</label>
              <input
                type="text"
                required
                value={editForm.adminName}
                onChange={(e) => setEditForm({ ...editForm, adminName: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Admin Email</label>
              <input
                type="email"
                required
                value={editForm.adminEmail}
                onChange={(e) => setEditForm({ ...editForm, adminEmail: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Maximum User Limit</label>
              <input
                type="number"
                value={editForm.maxUsers}
                onChange={(e) => setEditForm({ ...editForm, maxUsers: Number(e.target.value) })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Organization Status</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value as any })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                <option value="active">Active</option>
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
              Save Organization
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Extend Trial Period */}
      <Modal isOpen={showExtendModal} onClose={() => setShowExtendModal(false)} title="Extend Trial Period">
        <form onSubmit={handleSaveExtension} className="space-y-4">
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Organization Name</label>
              <input
                type="text"
                readOnly
                value={selectedOrg?.name || ""}
                className="w-full px-3.5 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-500 focus:outline-none cursor-not-allowed"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Current Expiry Date</label>
              <input
                type="text"
                readOnly
                value={selectedOrg?.trialEndDate ? selectedOrg.trialEndDate.split("T")[0] : ""}
                className="w-full px-3.5 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-500 focus:outline-none cursor-not-allowed"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Extension Days</label>
              <select
                value={extendForm.extensionDays}
                onChange={(e) => setExtendForm({ ...extendForm, extensionDays: Number(e.target.value) })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                <option value={7}>7 Days Extension</option>
                <option value={14}>14 Days Extension</option>
                <option value={30}>30 Days Extension</option>
              </select>
            </div>
            <div className="space-y-1 animate-pulse">
              <label className="text-3xs font-bold text-indigo-600 uppercase tracking-wider">New Trial Expiry Date (Auto-Calculated)</label>
              <input
                type="text"
                readOnly
                value={newTrialExpiryDate}
                className="w-full px-3.5 py-2 bg-indigo-50/50 border border-indigo-200 rounded-lg text-xs text-indigo-700 font-bold focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider font-semibold">Reason for Extension *</label>
              <textarea
                required
                rows={3}
                placeholder="e.g. Needs extra testing time to validate multi-node API integrations."
                value={extendForm.reason}
                onChange={(e) => setExtendForm({ ...extendForm, reason: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowExtendModal(false)}
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold focus:outline-none transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm focus:outline-none transition-colors"
            >
              Extend Trial
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Upgrade Plan */}
      <Modal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} title={`Upgrade Plan: ${selectedOrg?.name}`}>
        <form onSubmit={handleSaveUpgrade} className="space-y-4">
          <div className="space-y-3">
            <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Select New Subscription Plan</label>
            <div className="grid grid-cols-1 gap-2.5">
              {plans.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setUpgradePlanId(p.id)}
                  className={`p-3.5 border rounded-lg flex items-center justify-between cursor-pointer transition-all ${
                    upgradePlanId === p.id
                      ? "border-indigo-600 bg-indigo-50/40 text-indigo-700"
                      : "border-slate-200 hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <div>
                    <p className="text-xs font-bold">{p.name}</p>
                    <p className="text-4xs text-slate-400 mt-0.5">{p.description}</p>
                  </div>
                  <p className="text-xs font-semibold">${p.price}/mo</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowUpgradeModal(false)}
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold focus:outline-none transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm focus:outline-none transition-colors"
            >
              Confirm Upgrade
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Adjust Token Limit */}
      <Modal isOpen={showTokenModal} onClose={() => setShowTokenModal(false)} title={`Adjust AI Token Limit: ${selectedOrg?.name}`}>
        <form onSubmit={handleSaveTokenLimit} className="space-y-4">
          <div className="space-y-4">
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200/60 text-xs text-left leading-normal space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Organization Name:</span>
                <span className="font-bold text-slate-800">{selectedOrg?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Active Subscription Plan:</span>
                <span className="font-bold text-indigo-600">
                  {plans.find((p) => p.id === selectedOrg?.planId)?.name || "Unknown"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Plan Default Quota:</span>
                <span className="font-semibold text-slate-700">
                  {plans.find((p) => p.id === selectedOrg?.planId)?.tokenLimit || "N/A"}
                </span>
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

      {/* CONFIRMATION DIALOG: Delete Org */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Organization"
        description={`Are you sure you want to permanently delete '${selectedOrg?.name}'? This action cannot be undone. All user profiles, files, tokens, and active subscriptions associated with this organization will be immediately purged.`}
        confirmText="Permanently Delete"
        type="danger"
      />
    </div>
  );
}
