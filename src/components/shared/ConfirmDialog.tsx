"use client";

import React, { useEffect } from "react";
import { ShieldAlert, AlertTriangle, HelpCircle } from "lucide-react";

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  type?: "danger" | "warning" | "info";
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "info",
}) => {
  // Listen for Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const colorStyles = {
    danger: {
      bgIcon: "bg-rose-50 text-rose-600",
      button: "bg-rose-600 hover:bg-rose-700 focus:ring-rose-500/20",
      icon: ShieldAlert,
    },
    warning: {
      bgIcon: "bg-amber-50 text-amber-600",
      button: "bg-amber-600 hover:bg-amber-700 focus:ring-amber-500/20",
      icon: AlertTriangle,
    },
    info: {
      bgIcon: "bg-indigo-50 text-indigo-600",
      button: "bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500/20",
      icon: HelpCircle,
    },
  };

  const currentStyle = colorStyles[type];
  const IconComponent = currentStyle.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-2xs transition-opacity duration-300 animate-fade-in"
        onClick={onClose}
      />

      {/* Dialog box */}
      <div className="w-full max-w-md bg-white rounded-xl shadow-2xl border border-slate-200/80 overflow-hidden z-10 p-5 transform transition-all duration-300 animate-scale-in flex flex-col">
        <div className="flex gap-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${currentStyle.bgIcon}`}>
            <IconComponent className="w-5 h-5" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="text-sm font-semibold text-slate-800 tracking-tight leading-snug">{title}</h3>
            <p className="text-3xs text-slate-500 mt-1.5 leading-normal">{description}</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 mt-6 border-t border-slate-100 pt-4">
          <button
            onClick={onClose}
            className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold focus:outline-none transition-colors"
          >
            {cancelText}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-3.5 py-2 text-white rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 transition-colors ${currentStyle.button}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
