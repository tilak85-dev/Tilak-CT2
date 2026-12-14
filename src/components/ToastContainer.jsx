import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';

export default function ToastContainer() {
  const toasts = useSkillSwapStore((s) => s.toasts);
  const dismissToast = useSkillSwapStore((s) => s.dismissToast);

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const isSuccess = toast.type === 'success';
          const Icon = isError ? AlertTriangle : isSuccess ? CheckCircle2 : Info;
          const borderClass = isError
            ? 'border-rose-400/45 bg-rose-950/75 text-rose-50'
            : isSuccess
            ? 'border-emerald-400/45 bg-emerald-950/75 text-emerald-50'
            : 'border-cyan-400/45 bg-slate-900/75 text-zinc-50';

          const iconClass = isError
            ? 'text-rose-400'
            : isSuccess
            ? 'text-emerald-400'
            : 'text-cyan-400';

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 30, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-2xl backdrop-blur-2xl ${borderClass}`}
            >
              <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconClass}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold leading-tight">{toast.title}</p>
                {toast.message && (
                  <p className="mt-1 text-xs opacity-90 leading-relaxed">{toast.message}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 opacity-70 hover:opacity-100 hover:bg-white/10 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
