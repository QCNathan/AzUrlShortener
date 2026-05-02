import { useEffect } from 'react';
import { X, TrendingUp } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { ClickDateList } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface Props {
  vanity: string;
  shortUrl: string;
  data?: ClickDateList;
  isLoading: boolean;
  error?: Error | null;
  onClose: () => void;
}

export default function StatsModal({ vanity, shortUrl, data, isLoading, error, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const totalClicks = data?.Items.reduce((sum, d) => sum + d.Count, 0) ?? 0;

  const chartData = data?.Items.map(item => ({
    date: item.DateClicked,
    Clicks: item.Count,
  })) ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-modal-title"
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 animate-fade-in">
        {/* Header */}
        <div className="flex justify-between items-start mb-5">
          <div>
            <h2
              id="stats-modal-title"
              className="text-lg font-semibold text-gray-900 flex items-center gap-2"
            >
              <TrendingUp className="h-5 w-5 text-blue-600" />
              Click Statistics
            </h2>
            <p className="text-xs text-gray-400 font-mono mt-0.5">{shortUrl}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        {isLoading && (
          <div className="flex items-center justify-center h-52">
            <LoadingSpinner size="lg" />
          </div>
        )}

        {error && !isLoading && (
          <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2.5 rounded-lg">
            Failed to load statistics: {error.message}
          </div>
        )}

        {!isLoading && !error && data && (
          <>
            {/* Summary cards */}
            <div className="flex gap-3 mb-5">
              <div className="bg-blue-50 rounded-xl px-4 py-3 flex-1">
                <p className="text-xs text-blue-500 font-semibold uppercase tracking-wide">Total Clicks</p>
                <p className="text-3xl font-bold text-blue-700 mt-0.5">{totalClicks.toLocaleString()}</p>
              </div>
              <div className="bg-gray-50 rounded-xl px-4 py-3 flex-1">
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Slug</p>
                <p className="text-3xl font-bold text-gray-700 mt-0.5 font-mono truncate">{vanity}</p>
              </div>
            </div>

            {/* Chart */}
            {chartData.length === 0 ? (
              <div className="flex items-center justify-center h-36 text-gray-400 text-sm bg-gray-50 rounded-xl">
                No click data recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#9ca3af' }}
                    tickFormatter={v => (v as string).slice(5)} // Show MM-DD
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#9ca3af' }}
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#f0f6ff' }}
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #e5e7eb',
                      fontSize: '13px',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.07)',
                    }}
                  />
                  <Bar dataKey="Clicks" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </>
        )}
      </div>
    </div>
  );
}
