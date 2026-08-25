// ============================================
// PashuCare — Core UI Components (Professional Product Design)
// ============================================

import { type ReactNode } from 'react';
import { Check, AlertTriangle, Info, XCircle, X, Loader2, ArrowLeft } from 'lucide-react';
import type { HealthStatus } from '../types';
import { useTranslation } from '../i18n';
import { useToastStore } from '../stores';

// ===================== Status Badge =====================

const statusConfig: Record<HealthStatus, { badgeClass: string; dotClass: string }> = {
  healthy: { badgeClass: 'status-healthy', dotClass: 'bg-emerald-600' },
  under_treatment: { badgeClass: 'status-treatment', dotClass: 'bg-blue-600' },
  needs_attention: { badgeClass: 'status-attention', dotClass: 'bg-red-600' },
  critical: { badgeClass: 'status-attention', dotClass: 'bg-red-600' },
};

export function StatusBadge({ status }: { status: HealthStatus }) {
  const { t } = useTranslation();
  const config = statusConfig[status];
  const label = t.status[status] || status;
  return (
    <span className={`status-badge ${config.badgeClass}`} role="status" aria-label={label}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

// ===================== Risk Badge =====================

const riskConfig: Record<string, { badgeClass: string; dotClass: string; label: string }> = {
  low: { badgeClass: 'status-healthy', dotClass: 'bg-emerald-600', label: 'Low Risk' },
  medium: { badgeClass: 'bg-amber-50 text-amber-900 border border-amber-200', dotClass: 'bg-amber-600', label: 'Moderate Risk' },
  high: { badgeClass: 'status-attention', dotClass: 'bg-red-600', label: 'High Risk' },
  urgent: { badgeClass: 'bg-red-100 text-red-950 border border-red-300 font-bold', dotClass: 'bg-red-700 animate-pulse', label: 'Urgent Attention' },
  critical: { badgeClass: 'bg-red-100 text-red-950 border border-red-300 font-bold', dotClass: 'bg-red-700 animate-pulse', label: 'Critical' },
};

export function RiskBadge({ level }: { level?: string }) {
  const { t } = useTranslation();
  const rawKey = (level || 'high').toLowerCase();
  const config = riskConfig[rawKey] || riskConfig.high;
  const label = (t?.risk && (t.risk as any)[rawKey]) || config.label || rawKey.toUpperCase();
  return (
    <span className={`status-badge ${config.badgeClass}`} role="status" aria-label={`Risk: ${label}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

// ===================== Step Progress =====================

interface StepProgressProps {
  steps: string[];
  current: number;
}

export function StepProgress({ steps, current }: StepProgressProps) {
  return (
    <nav aria-label="Progress" className="w-full">
      <ol className="flex items-center justify-between gap-2 border-b border-gray-200 pb-4">
        {steps.map((step, i) => {
          const isCompleted = i < current;
          const isCurrent = i === current;
          return (
            <li key={i} className="flex items-center gap-2 flex-1 last:flex-none">
              <div className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                    isCompleted
                      ? 'bg-primary-800 text-white'
                      : isCurrent
                      ? 'border-2 border-primary-800 text-primary-800 font-bold'
                      : 'border border-gray-300 text-gray-400'
                  }`}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : i + 1}
                </span>
                <span
                  className={`text-xs hidden md:inline font-medium ${
                    isCurrent ? 'text-gray-900 font-semibold' : isCompleted ? 'text-gray-700' : 'text-gray-400'
                  }`}
                >
                  {step}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className="flex-1 h-px bg-gray-200 min-w-[12px]" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// ===================== Loading Skeleton =====================

export function LoadingSkeleton({ className = '' }: { className?: string }) {
  return <div className={`bg-gray-100 animate-pulse rounded ${className}`} aria-hidden="true" />;
}

export function PageSkeleton() {
  return (
    <div className="page-container space-y-6" aria-label="Loading page">
      <LoadingSkeleton className="h-7 w-48" />
      <LoadingSkeleton className="h-4 w-72" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
        {[1, 2, 3, 4].map((i) => (
          <LoadingSkeleton key={i} className="h-20 w-full" />
        ))}
      </div>
      <div className="panel-base p-6 space-y-4">
        <LoadingSkeleton className="h-5 w-40" />
        <LoadingSkeleton className="h-10 w-full" />
        <LoadingSkeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

// ===================== Empty State =====================

interface EmptyStateProps {
  icon?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, subtitle, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="panel-base py-16 px-6 text-center" role="status">
      <h3 className="text-sm font-semibold text-gray-900 mb-1">{title}</h3>
      {subtitle && <p className="text-xs text-gray-500 mb-5 max-w-sm mx-auto">{subtitle}</p>}
      {actionLabel && onAction && (
        <button onClick={onAction} className="btn-primary text-xs">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

// ===================== Error State =====================

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  const { t } = useTranslation();
  return (
    <div className="panel-base py-16 px-6 text-center border-red-200" role="alert">
      <XCircle className="w-8 h-8 text-red-600 mx-auto mb-3" />
      <h3 className="text-sm font-semibold text-gray-900 mb-1">{title || t.common.somethingWrong}</h3>
      <p className="text-xs text-gray-500 mb-5 max-w-sm mx-auto">{message || t.common.reportSafe}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary text-xs">
          {t.common.retry}
        </button>
      )}
    </div>
  );
}

// ===================== Network Status =====================

export function NetworkStatus() {
  const { t } = useTranslation();
  const isOnline = navigator.onLine;
  if (isOnline) return null;
  return (
    <div
      className="bg-amber-700 text-white px-4 py-2 text-center text-xs font-medium flex items-center justify-center gap-2"
      role="alert"
    >
      <AlertTriangle className="w-3.5 h-3.5" />
      <span>{t.common.noInternet} — {t.common.infoSaved}</span>
    </div>
  );
}

// ===================== Toast Notifications =====================

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="panel-base flex items-start gap-3 p-3.5 shadow-md bg-white border-gray-300"
          role="alert"
        >
          {toast.type === 'success' ? (
            <Check className="w-4 h-4 text-emerald-700 mt-0.5" />
          ) : toast.type === 'error' ? (
            <XCircle className="w-4 h-4 text-red-600 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-blue-600 mt-0.5" />
          )}
          <p className="flex-1 text-xs font-medium text-gray-800">{toast.message}</p>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-gray-400 hover:text-gray-600 min-h-0 min-w-0"
            aria-label="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

// ===================== Loading Spinner =====================

export function LoadingSpinner({ text }: { text?: string }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3" role="status">
      <Loader2 className="w-6 h-6 text-gray-600 animate-spin" />
      <p className="text-xs text-gray-500 font-medium">{text || t.common.loading}</p>
    </div>
  );
}

// ===================== Page Header =====================

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, showBack, onBack, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200 mb-8">
      <div className="flex items-start gap-3">
        {showBack && (
          <button
            onClick={onBack}
            className="p-1.5 -ml-1.5 rounded text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 font-sans">{title}</h1>
          {subtitle && <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  );
}

// ===================== Confirm Dialog =====================

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'primary';
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  variant = 'primary',
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" role="dialog" aria-modal="true">
      <div className="panel-base p-6 max-w-md w-full shadow-lg">
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        <p className="text-xs text-gray-600 mt-2">{message}</p>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onCancel} className="btn-secondary text-xs">
            {cancelLabel || t.common.cancel}
          </button>
          <button onClick={onConfirm} className={variant === 'danger' ? 'btn-danger text-xs' : 'btn-primary text-xs'}>
            {confirmLabel || t.common.confirm}
          </button>
        </div>
      </div>
    </div>
  );
}
