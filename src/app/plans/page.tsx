"use client";

import React, { useState } from "react";
import { useDashboard, Plan } from "@/context/DashboardContext";
import { Modal } from "@/components/shared/Modal";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import {
  Plus,
  Edit,
  Copy,
  Trash2,
  Check,
  X,
  CreditCard,
  Sliders,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  MoreVertical,
} from "lucide-react";

export default function PlansPage() {
  const {
    plans,
    addPlan,
    updatePlan,
    deletePlan,
    duplicatePlan,
  } = useDashboard();

  // Modals Controls
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const [isEditMode, setIsEditMode] = useState(false);

  // Form State
  const [formState, setFormState] = useState({
    name: "",
    description: "",
    price: 0,
    billingCycle: "monthly" as Plan["billingCycle"],
    maxUsers: 5,
    tokenLimit: "50K",
    storageLimit: "1GB",
    features: {
      ingenConnect: false,
      ingenData: false,
      ingenCustomer: false,
      ingenOptim: false,
      ingenTracker: false,
      // sparkAI: false,
    },
    status: "active" as Plan["status"],
  });

  const handleOpenCreate = () => {
    setIsEditMode(false);
    setFormState({
      name: "",
      description: "",
      price: 19,
      billingCycle: "monthly",
      maxUsers: 10,
      tokenLimit: "100K",
      storageLimit: "5GB",
      features: {
        ingenConnect: true,
        ingenData: false,
        ingenCustomer: false,
        ingenOptim: true,
        ingenTracker: false,
        // sparkAI: true,
      },
      status: "active",
    });
    setShowFormModal(true);
  };

  const handleOpenEdit = (plan: Plan) => {
    setSelectedPlan(plan);
    setIsEditMode(true);
    setFormState({
      name: plan.name,
      description: plan.description,
      price: plan.price,
      billingCycle: plan.billingCycle,
      maxUsers: plan.maxUsers,
      tokenLimit: plan.tokenLimit,
      storageLimit: plan.storageLimit,
      features: {
        ingenConnect: plan.features.ingenConnect || false,
        ingenData: plan.features.ingenData || false,
        ingenCustomer: plan.features.ingenCustomer || false,
        ingenOptim: plan.features.ingenOptim || false,
        ingenTracker: plan.features.ingenTracker || false,
        // sparkAI: plan.features.sparkAI || false,
      },
      status: plan.status,
    });
    setShowFormModal(true);
    setActiveMenuId(null);
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name) {
      alert("Plan name is required");
      return;
    }

    if (isEditMode && selectedPlan) {
      updatePlan(selectedPlan.id, formState);
    } else {
      addPlan(formState);
    }
    setShowFormModal(false);
  };

  const handleOpenDelete = (plan: Plan) => {
    setSelectedPlan(plan);
    setShowDeleteConfirm(true);
    setActiveMenuId(null);
  };

  const handleConfirmDelete = () => {
    if (selectedPlan) {
      deletePlan(selectedPlan.id);
      setSelectedPlan(null);
    }
  };

  const getFeatureCount = (features: Plan["features"]) => {
    return Object.values(features).filter(Boolean).length;
  };

  const toggleFeature = (key: keyof Plan["features"]) => {
    setFormState((prev) => ({
      ...prev,
      features: {
        ...prev.features,
        [key]: !prev.features[key],
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Subscription Plans</h1>
          <p className="text-3xs text-slate-500 mt-1">Configure subscription tiers, feature flags, pricing metrics, and token quotas.</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3.5 py-2 text-xs font-semibold shadow-sm transition-all hover:translate-y-[-1px]"
        >
          <Plus className="w-4 h-4" /> Create Plan
        </button>
      </div>

      {/* Plans Table */}
      <div className="bg-white rounded-xl border border-slate-200/70 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-xs font-semibold text-slate-500 select-none">
                <th className="px-5 py-4">Plan Name</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Billing Cycle</th>
                <th className="px-5 py-4">User Limit</th>
                <th className="px-5 py-4">AI Token Quota</th>
                <th className="px-5 py-4">Storage Limit</th>
                <th className="px-5 py-4">Active Features</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
              {plans.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <CreditCard className="w-8 h-8 text-slate-300" />
                      <p className="font-medium">No subscription tiers configured yet.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                plans.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4.5">
                      <div className="text-left">
                        <span className="font-semibold text-slate-800 block leading-tight">{p.name}</span>
                        <span className="text-4xs text-slate-400 mt-0.5 block">{p.description}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4.5 font-bold text-slate-800">
                      ${p.price}
                    </td>
                    <td className="px-5 py-4.5 capitalize font-medium text-slate-700">
                      {p.billingCycle}
                    </td>
                    <td className="px-5 py-4.5 font-semibold text-slate-700">
                      {p.maxUsers} Users
                    </td>
                    <td className="px-5 py-4.5 font-semibold text-indigo-600">
                      {p.tokenLimit}
                    </td>
                    <td className="px-5 py-4.5 font-semibold text-slate-700">
                      {p.storageLimit}
                    </td>
                    <td className="px-5 py-4.5">
                      <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-3xs font-semibold">
                        {getFeatureCount(p.features)} Features Active
                      </span>
                    </td>
                    <td className="px-5 py-4.5">
                      <span className={`px-2 py-0.5 rounded-full text-3xs font-semibold capitalize border ${p.status === "active"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                        : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-4.5 text-right relative">
                      <div className="inline-block text-left">
                        <button
                          onClick={() => setActiveMenuId(activeMenuId === p.id ? null : p.id)}
                          className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                        >
                          <MoreVertical className="w-4.5 h-4.5" />
                        </button>

                        {/* Actions menu popup */}
                        {activeMenuId === p.id && (
                          <div className="absolute right-0 top-8 w-40 bg-white border border-slate-200 rounded-lg shadow-xl z-50 p-1 animate-slide-down">
                            <button
                              onClick={() => handleOpenEdit(p)}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-left"
                            >
                              <Edit className="w-3.5 h-3.5 text-slate-400" /> Edit Plan
                            </button>
                            <button
                              onClick={() => {
                                duplicatePlan(p.id);
                                setActiveMenuId(null);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-left"
                            >
                              <Copy className="w-3.5 h-3.5 text-slate-400" /> Duplicate Plan
                            </button>
                            <div className="w-full h-px bg-slate-100 my-1" />
                            <button
                              onClick={() => handleOpenDelete(p)}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-rose-600 rounded-lg hover:bg-rose-50 transition-colors text-left"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete Plan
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
      </div>

      {/* MODAL: Create/Edit Plan */}
      <Modal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        title={isEditMode ? `Edit Subscription Plan: ${selectedPlan?.name}` : "Create Subscription Plan"}
        size="lg"
      >
        <form onSubmit={handleSavePlan} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Plan Name *</label>
              <input
                type="text"
                required
                placeholder="Starter Plan"
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Price per Month ($) *</label>
              <input
                type="number"
                required
                value={formState.price}
                onChange={(e) => setFormState({ ...formState, price: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Plan Description</label>
              <input
                type="text"
                placeholder="Summarize the target audience or limits of this tier..."
                value={formState.description}
                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Billing Cycle</label>
              <select
                value={formState.billingCycle}
                onChange={(e) => setFormState({ ...formState, billingCycle: e.target.value as any })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                <option value="monthly">Monthly Recurring</option>
                <option value="yearly">Yearly Recurring</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Maximum User Limit</label>
              <input
                type="number"
                value={formState.maxUsers}
                onChange={(e) => setFormState({ ...formState, maxUsers: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">AI Token Limit (Quota)</label>
              <input
                type="text"
                placeholder="e.g. 500K, 2M, Unlimited"
                value={formState.tokenLimit}
                onChange={(e) => setFormState({ ...formState, tokenLimit: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Storage Limit Quota</label>
              <input
                type="text"
                placeholder="e.g. 10GB, 100GB, 1TB"
                value={formState.storageLimit}
                onChange={(e) => setFormState({ ...formState, storageLimit: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
          </div>

          {/* Feature Toggles section */}
          <div className="space-y-2.5 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <Sliders className="w-4 h-4 text-indigo-500" /> Feature Toggles & Licenses
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {(Object.keys(formState.features) as Array<keyof typeof formState.features>).map((key) => {
                const featureLabels: Record<string, string> = {
                  ingenConnect: "Ingen Connect",
                  ingenData: "Ingen Data",
                  ingenCustomer: "Ingen Customer",
                  ingenOptim: "Ingen Optim",
                  ingenTracker: "Ingen Tracker",
                  // sparkAI: "Spark AI",
                };
                const isEnabled = formState.features[key];

                return (
                  <div
                    key={key}
                    onClick={() => toggleFeature(key)}
                    className={`p-2.5 border rounded-lg flex items-center justify-between cursor-pointer transition-all ${isEnabled
                      ? "border-emerald-300 bg-emerald-50/25 text-emerald-800"
                      : "border-slate-200 hover:bg-slate-50 text-slate-500"
                      }`}
                  >
                    <span className="text-xs font-semibold">{featureLabels[key]}</span>
                    <button type="button" className="text-slate-400 hover:text-slate-600">
                      {isEnabled ? (
                        <ToggleRight className="w-6.5 h-6.5 text-emerald-600" />
                      ) : (
                        <ToggleLeft className="w-6.5 h-6.5 text-slate-400" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowFormModal(false)}
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold focus:outline-none transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm focus:outline-none transition-colors"
            >
              Save Plan config
            </button>
          </div>
        </form>
      </Modal>

      {/* CONFIRM DELETE */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Subscription Plan"
        description={`Are you sure you want to permanently delete the plan '${selectedPlan?.name}'? If tenants are currently assigned to this plan, their licensing status will be broken.`}
        confirmText="Confirm Delete"
        type="danger"
      />
    </div>
  );
}
