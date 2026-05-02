import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useMsal } from '@azure/msal-react';
import { Plus, Pencil, Archive, BarChart2, ExternalLink, Search, AlertTriangle } from 'lucide-react';
import { createApiClient } from '../api/client';
import type { ShortUrlEntity } from '../types';
import CopyButton from '../components/CopyButton';
import LoadingSpinner from '../components/LoadingSpinner';
import UrlFormModal from '../components/UrlFormModal';
import StatsModal from '../components/StatsModal';

type ActiveModal =
  | { kind: 'create' }
  | { kind: 'edit'; url: ShortUrlEntity }
  | { kind: 'stats'; url: ShortUrlEntity }
  | { kind: 'archive'; url: ShortUrlEntity }
  | null;

export default function Dashboard() {
  const { instance, accounts } = useMsal();
  const account = accounts[0]!;
  const api = useMemo(() => createApiClient(instance, account), [instance, account]);
  const qc = useQueryClient();

  const [modal, setModal] = useState<ActiveModal>(null);
  const [search, setSearch] = useState('');

  // ── Data fetching ──────────────────────────────────────────────────────────

  const { data: listData, isLoading, error: listError } = useQuery({
    queryKey: ['urls'],
    queryFn: () => api.listUrls(),
    staleTime: 30_000,
  });

  const activeVanity = modal?.kind === 'stats' ? modal.url.RowKey : null;
  const { data: statsData, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ['stats', activeVanity],
    queryFn: () => api.getClickStats(activeVanity!),
    enabled: activeVanity !== null,
    staleTime: 60_000,
  });

  // ── Mutations ──────────────────────────────────────────────────────────────

  const invalidate = () => qc.invalidateQueries({ queryKey: ['urls'] });

  const createMut = useMutation({
    mutationFn: (d: { Url: string; Title: string; Vanity?: string }) => api.createUrl(d),
    onSuccess: invalidate,
  });

  const updateMut = useMutation({
    mutationFn: (d: Pick<ShortUrlEntity, 'PartitionKey' | 'RowKey' | 'Url' | 'Title'>) =>
      api.updateUrl(d),
    onSuccess: invalidate,
  });

  const archiveMut = useMutation({
    mutationFn: (url: ShortUrlEntity) =>
      api.archiveUrl({ PartitionKey: url.PartitionKey, RowKey: url.RowKey }),
    onSuccess: () => { invalidate(); setModal(null); },
  });

  // ── Derived state ──────────────────────────────────────────────────────────

  const urls = listData?.UrlList ?? [];
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return urls;
    return urls.filter(
      u =>
        u.Title?.toLowerCase().includes(q) ||
        u.Url?.toLowerCase().includes(q) ||
        u.RowKey?.toLowerCase().includes(q)
    );
  }, [urls, search]);

  const totalClicks = urls.reduce((sum, u) => sum + (u.Clicks ?? 0), 0);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleSave = async (formData: { Url: string; Title: string; Vanity?: string }) => {
    if (modal?.kind === 'edit') {
      await updateMut.mutateAsync({
        PartitionKey: modal.url.PartitionKey,
        RowKey: modal.url.RowKey,
        Url: formData.Url,
        Title: formData.Title,
      });
    } else {
      await createMut.mutateAsync(formData);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div>
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">URL Manager</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {urls.length} link{urls.length !== 1 ? 's' : ''} · {totalClicks.toLocaleString()} total clicks
          </p>
        </div>
        <button
          onClick={() => setModal({ kind: 'create' })}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" />
          New URL
        </button>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total URLs" value={urls.length} />
        <StatCard label="Total Clicks" value={totalClicks.toLocaleString()} />
        <StatCard
          label="Most clicked"
          value={urls.length ? Math.max(...urls.map(u => u.Clicks ?? 0)).toLocaleString() : '—'}
        />
        <StatCard
          label="Avg clicks"
          value={urls.length ? Math.round(totalClicks / urls.length) : '—'}
        />
      </div>

      {/* URL table card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            <input
              type="search"
              placeholder="Search URLs…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              aria-label="Search URLs"
            />
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex items-center justify-center h-52">
            <LoadingSpinner size="lg" />
          </div>
        )}

        {/* Error */}
        {listError && !isLoading && (
          <div className="flex items-center gap-3 m-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            <AlertTriangle className="h-5 w-5 flex-shrink-0" />
            <span>Failed to load URLs: {listError instanceof Error ? listError.message : 'Unknown error'}</span>
          </div>
        )}

        {/* Table */}
        {!isLoading && !listError && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm" aria-label="Shortened URLs">
              <thead>
                <tr className="bg-gray-50/60 border-b border-gray-100">
                  <Th>Title / Slug</Th>
                  <Th>Short URL</Th>
                  <Th className="hidden md:table-cell">Destination</Th>
                  <Th className="text-right">Clicks</Th>
                  <Th className="w-24" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-14 text-gray-400 text-sm">
                      {search
                        ? 'No URLs match your search.'
                        : 'No URLs yet — create your first one!'}
                    </td>
                  </tr>
                )}
                {filtered.map(url => (
                  <tr key={url.RowKey} className="hover:bg-gray-50/60 group transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-900 truncate max-w-[160px]">
                        {url.Title || <span className="text-gray-400 italic font-normal">Untitled</span>}
                      </p>
                      <p className="text-xs text-gray-400 font-mono mt-0.5">/{url.RowKey}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <CopyButton text={url.ShortUrl} />
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell max-w-[260px]">
                      <a
                        href={url.Url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-gray-500 hover:text-blue-600 transition-colors text-xs group/link"
                      >
                        <span className="truncate">{url.Url}</span>
                        <ExternalLink className="h-3 w-3 flex-shrink-0 opacity-0 group-hover/link:opacity-100 transition-opacity" />
                      </a>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="font-semibold text-gray-900">
                        {(url.Clicks ?? 0).toLocaleString()}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <IconBtn
                          icon={<BarChart2 className="h-4 w-4" />}
                          label="View statistics"
                          onClick={() => setModal({ kind: 'stats', url })}
                        />
                        <IconBtn
                          icon={<Pencil className="h-4 w-4" />}
                          label="Edit"
                          onClick={() => setModal({ kind: 'edit', url })}
                        />
                        <IconBtn
                          icon={<Archive className="h-4 w-4" />}
                          label="Archive"
                          onClick={() => setModal({ kind: 'archive', url })}
                          danger
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Modals ─────────────────────────────────────────────────────────── */}

      {(modal?.kind === 'create' || modal?.kind === 'edit') && (
        <UrlFormModal
          onClose={() => setModal(null)}
          onSave={handleSave}
          editTarget={modal.kind === 'edit' ? modal.url : undefined}
        />
      )}

      {modal?.kind === 'stats' && (
        <StatsModal
          vanity={modal.url.RowKey}
          shortUrl={modal.url.ShortUrl}
          data={statsData ?? undefined}
          isLoading={statsLoading}
          error={statsError}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === 'archive' && (
        <ArchiveDialog
          url={modal.url}
          isPending={archiveMut.isPending}
          onCancel={() => setModal(null)}
          onConfirm={() => archiveMut.mutate(modal.url)}
        />
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-4">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  );
}

function Th({ children, className = '' }: { children?: React.ReactNode; className?: string }) {
  return (
    <th className={`text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide ${className}`}>
      {children}
    </th>
  );
}

function IconBtn({
  icon,
  label,
  onClick,
  danger = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`p-1.5 rounded-lg transition-colors ${
        danger
          ? 'text-gray-400 hover:text-red-600 hover:bg-red-50'
          : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'
      }`}
    >
      {icon}
    </button>
  );
}

function ArchiveDialog({
  url,
  isPending,
  onCancel,
  onConfirm,
}: {
  url: ShortUrlEntity;
  isPending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onCancel} aria-hidden="true" />
      <div className="relative bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-fade-in">
        <div className="flex items-start gap-3 mb-4">
          <div className="bg-red-100 rounded-full p-2 flex-shrink-0">
            <AlertTriangle className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Archive this URL?</h3>
            <p className="text-sm text-gray-500 mt-1">
              <span className="font-mono text-gray-700">/{url.RowKey}</span> will stop redirecting.
              This cannot be undone.
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            {isPending && <LoadingSpinner size="sm" />}
            Archive
          </button>
        </div>
      </div>
    </div>
  );
}
