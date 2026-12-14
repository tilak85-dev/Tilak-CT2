import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Download,
  Coins,
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
  CheckCircle2,
} from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import {
  buildLedgerCsv,
  getMemberLedgerSummary,
} from '../engine/skillSwapEngine';
import { formatDateTime } from '../utils/formatters';
import SpotlightCard from './SpotlightCard';
import { AnimatedCounter } from './KineticText';
import SectorHeader from './SectorHeader';

export default function WalletView() {
  const members = useSkillSwapStore((s) => s.members);
  const ledger = useSkillSwapStore((s) => s.ledger);
  const activeMemberId = useSkillSwapStore((s) => s.activeMemberId);
  const pushToast = useSkillSwapStore((s) => s.pushToast);

  const activeMember = members.find((m) => m.id === activeMemberId);
  const summary = getMemberLedgerSummary(ledger, activeMemberId);

  const handleExportCsv = () => {
    const csvContent = buildLedgerCsv(summary.entries, activeMember?.name || 'Member');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const slug = (activeMember?.name || 'member')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `skillswap-ledger-${slug}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    pushToast({
      type: 'success',
      title: 'Ledger Exported',
      message: `Downloaded ${summary.entries.length} transaction record${
        summary.entries.length === 1 ? '' : 's'
      } as CSV.`,
    });
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'EARNING':
        return 'border-emerald-400/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
      case 'REFUND':
        return 'border-cyan-400/40 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300';
      case 'BOOKING':
      default:
        return 'border-rose-400/40 bg-rose-500/15 text-rose-700 dark:text-rose-300';
    }
  };

  return (
    <div className="space-y-6">
      <SectorHeader
        eyebrow="SECTOR 02 // LEDGER TELEMETRY"
        title="CREDIT WALLET"
        complexityBadge="Fold Balance: O(L) • CSV Export: O(L)"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300">
            Immutable time-credit accounting for{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {activeMember?.name}
            </span>
            . Every credit change is ledger-derived.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleExportCsv}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 animate-gradient-text px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-violet-600/25 ring-1 ring-white/25 transition"
        >
          <Download className="h-4 w-4" />
          <span>Export Ledger as CSV</span>
        </motion.button>
      </div>

      {/* Frosted 3D Glass KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SpotlightCard
          asArticle={false}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="rounded-2xl p-4 sm:p-5 glass-card-interactive"
        >
          <div className="text-xs font-medium text-slate-600 dark:text-zinc-400">
            Starting Credits
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-zinc-50">
            <AnimatedCounter value={summary.startingCredits} suffix=" cr" />
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
            Base grant for every member
          </p>
        </SpotlightCard>

        <SpotlightCard
          asArticle={false}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="rounded-2xl p-4 sm:p-5 glass-card-interactive"
        >
          <div className="text-xs font-medium text-slate-600 dark:text-zinc-400">
            Sum of Ledger Entries
          </div>
          <div
            className={`mt-2 text-2xl font-bold ${
              summary.ledgerSum >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            <AnimatedCounter
              value={summary.ledgerSum}
              prefix={summary.ledgerSum > 0 ? '+' : ''}
              suffix=" cr"
            />
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
            Across {summary.entries.length} ledger transaction
            {summary.entries.length === 1 ? '' : 's'}
          </p>
        </SpotlightCard>

        <SpotlightCard
          asArticle={false}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="rounded-2xl p-4 sm:p-5 border-cyan-400/35 glass-card-interactive"
        >
          <div className="flex items-center gap-1.5 text-xs font-medium text-cyan-700 dark:text-cyan-300">
            <Coins className="h-4 w-4" />
            <span>Live Computed Balance</span>
          </div>
          <div
            data-testid="wallet-computed-balance"
            className="mt-2 text-2xl font-bold text-cyan-600 dark:text-cyan-300"
          >
            <AnimatedCounter value={summary.computedBalance} suffix=" cr" />
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400 font-mono-tabular">
            10 + ({summary.ledgerSum}) = {summary.computedBalance}
          </p>
        </SpotlightCard>

        <SpotlightCard
          asArticle={false}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="rounded-2xl p-4 sm:p-5 border-emerald-400/35 glass-card-interactive"
        >
          <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            <span>Ledger Reconciliation</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span
              data-testid="reconciled-badge"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-200 backdrop-blur-md"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {summary.isReconciled ? 'Reconciled' : 'Mismatch'}
            </span>
          </div>
          <p className="mt-2 text-[11px] font-mono-tabular text-slate-500 dark:text-zinc-400">
            10 + Sum(Ledger) === {summary.computedBalance}
          </p>
        </SpotlightCard>
      </div>

      {/* Transaction Ledger Table */}
      <section className="glass-card rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/20 dark:border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-violet-500" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-zinc-100">
              Transaction Ledger (Newest First)
            </h3>
          </div>
          <span className="text-xs font-mono-tabular text-slate-500 dark:text-zinc-400">
            {summary.entries.length} entries
          </span>
        </div>

        {summary.entries.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-zinc-400">
            No transactions yet. Your balance equals your 10 starting credits.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-white/20 dark:border-white/[0.08] bg-white/30 dark:bg-white/[0.03] text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400">
                <tr>
                  <th className="px-5 py-3">Date / Time</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Booking ID</th>
                  <th className="px-5 py-3">Skill Title</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/[0.06]">
                {summary.entries.map((entry, idx) => {
                  const isPositive = entry.amount >= 0;
                  return (
                    <motion.tr
                      key={entry.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.25) }}
                      className="hover:bg-white/40 dark:hover:bg-white/[0.04] transition"
                    >
                      <td className="px-5 py-3.5 whitespace-nowrap text-slate-700 dark:text-zinc-300 font-mono-tabular text-xs">
                        {formatDateTime(entry.timestamp)}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm ${getTypeBadge(
                            entry.type
                          )}`}
                        >
                          {isPositive ? (
                            <ArrowUpRight className="h-3 w-3" />
                          ) : (
                            <ArrowDownRight className="h-3 w-3" />
                          )}
                          {entry.type}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap font-mono-tabular font-semibold text-slate-800 dark:text-zinc-200">
                        {entry.bookingId}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-slate-900 dark:text-zinc-100">
                          {entry.offerTitle}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                          {entry.note}
                        </div>
                      </td>
                      <td
                        className={`px-5 py-3.5 whitespace-nowrap text-right font-mono-tabular font-bold ${
                          isPositive
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isPositive ? `+${entry.amount}` : entry.amount}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
