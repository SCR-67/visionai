import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { AnalysisHistoryItem } from '../types';
import { Modal } from '../components/Modal';
import { useNotification } from '../context/NotificationContext';
import {
  History as HistoryIcon,
  Search,
  Trash2,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Cpu,
  Layers,
  Filter,
  RefreshCw,
} from 'lucide-react';

export const History: React.FC = () => {
  const [historyItems, setHistoryItems] = useState<AnalysisHistoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('all');
  
  const [selectedItem, setSelectedItem] = useState<AnalysisHistoryItem | null>(null);
  const [clearing, setClearing] = useState<boolean>(false);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);

  const { addToast } = useNotification();

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const data = await api.getHistory(100, 0);
      setHistoryItems(data);
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDeleteItem = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.deleteHistoryItem(id);
      addToast('History entry removed.', 'info', 'Deleted');
      setHistoryItems((prev) => prev.filter((item) => item.id !== id));
      if (selectedItem?.id === id) setSelectedItem(null);
    } catch (err) {
      addToast('Failed to delete history item.', 'error', 'Error');
    }
  };

  const handleClearAll = async () => {
    setClearing(true);
    try {
      await api.clearHistory();
      addToast('All analysis history logs cleared.', 'info', 'History Cleared');
      setHistoryItems([]);
      setShowClearConfirm(false);
      setSelectedItem(null);
    } catch (err) {
      addToast('Failed to clear history.', 'error', 'Error');
    } finally {
      setClearing(false);
    }
  };

  const filteredItems = historyItems.filter((item) => {
    const matchesSearch =
      item.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.prediction.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.task_type.toLowerCase().includes(searchQuery.toLowerCase());

    if (filterType === 'all') return matchesSearch;
    if (filterType === 'REAL') return matchesSearch && item.prediction === 'REAL';
    if (filterType === 'FAKE') return matchesSearch && item.prediction === 'FAKE';
    if (filterType === 'face') return matchesSearch && (item.task_type.includes('Face') || item.faces_detected > 0);
    return matchesSearch;
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Clear Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <HistoryIcon className="w-7 h-7 text-indigo-400" />
            <span>Analysis History</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Browse and inspect previous image classification runs and facial biometric queries
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchHistory}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-700 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {historyItems.length > 0 && (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-300 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-700/50 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>
      </div>

      {/* Controls Bar: Search & Filter Tabs */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by filename, prediction, or task..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 text-xs overflow-x-auto pb-1 sm:pb-0">
          <span className="text-slate-500 font-semibold flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </span>
          {[
            { id: 'all', label: 'All Logs' },
            { id: 'REAL', label: 'REAL' },
            { id: 'FAKE', label: 'FAKE' },
            { id: 'face', label: 'Face Tasks' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                filterType === f.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* History Table / List View */}
      <div className="glass-panel rounded-3xl overflow-hidden border border-slate-800">
        {loading ? (
          <div className="p-16 text-center text-slate-400 space-y-3">
            <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto" />
            <p className="text-xs">Loading database records...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <HistoryIcon className="w-12 h-12 text-slate-600 mx-auto" />
            <h4 className="text-base font-bold text-slate-300">No History Records</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery
                ? 'No analyses matched your current filter criteria.'
                : 'Run an analysis on the Image Analyzer or Face Recognition page to log records.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Image</th>
                  <th className="py-3.5 px-4">Filename</th>
                  <th className="py-3.5 px-4">Task</th>
                  <th className="py-3.5 px-4">Prediction</th>
                  <th className="py-3.5 px-4">Confidence</th>
                  <th className="py-3.5 px-4">Faces</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredItems.map((item) => {
                  const isReal = item.prediction === 'REAL';
                  const isFake = item.prediction === 'FAKE';
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className="hover:bg-slate-900/60 cursor-pointer transition"
                    >
                      {/* Image Thumbnail */}
                      <td className="py-3 px-4">
                        <div className="w-12 h-12 rounded-xl bg-slate-900 overflow-hidden border border-slate-800 flex items-center justify-center flex-shrink-0">
                          {item.thumbnail ? (
                            <img
                              src={item.thumbnail}
                              alt="Thumbnail"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Cpu className="w-5 h-5 text-slate-600" />
                          )}
                        </div>
                      </td>

                      {/* Filename */}
                      <td className="py-3 px-4 font-semibold text-white truncate max-w-[160px]">
                        {item.filename}
                      </td>

                      {/* Task */}
                      <td className="py-3 px-4 text-slate-400">
                        {item.task_type}
                      </td>

                      {/* Prediction */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-bold text-[11px] ${
                            isReal
                              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
                              : isFake
                              ? 'bg-rose-950/80 text-rose-300 border border-rose-800/60'
                              : 'bg-indigo-950/80 text-indigo-300 border border-indigo-800/60'
                          }`}
                        >
                          {isReal ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          ) : isFake ? (
                            <AlertTriangle className="w-3 h-3 text-rose-400" />
                          ) : null}
                          <span>{item.prediction}</span>
                        </span>
                      </td>

                      {/* Confidence */}
                      <td className="py-3 px-4 font-mono font-bold text-slate-200">
                        {item.confidence}%
                      </td>

                      {/* Faces */}
                      <td className="py-3 px-4">
                        {item.faces_detected > 0 ? (
                          <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/60 font-mono">
                            {item.faces_detected} faces
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="py-3 px-4 text-slate-400 text-[11px] whitespace-nowrap">
                        {item.created_at || 'Recent'}
                      </td>

                      {/* Action */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedItem(item)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition"
                            title="Inspect Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteItem(item.id, e)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Inspection Modal */}
      <Modal
        isOpen={selectedItem !== null}
        onClose={() => setSelectedItem(null)}
        title="Analysis Details"
        maxWidth="max-w-xl"
      >
        {selectedItem && (
          <div className="space-y-5 text-xs text-slate-300">
            {/* Thumbnail Preview */}
            {selectedItem.thumbnail && (
              <div className="flex justify-center p-3 rounded-2xl bg-slate-950 border border-slate-800">
                <img
                  src={selectedItem.thumbnail}
                  alt="Full Target"
                  className="max-h-60 rounded-xl object-contain"
                />
              </div>
            )}

            {/* Metrics Breakdown */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-500 block">Classification</span>
                <span className="text-base font-bold text-white block">
                  {selectedItem.prediction}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-500 block">Confidence Score</span>
                <span className="text-base font-bold text-cyan-400 font-mono block">
                  {selectedItem.confidence}%
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-500 block">Task Type</span>
                <span className="font-semibold text-slate-200 block">
                  {selectedItem.task_type}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-500 block">Model Engine</span>
                <span className="font-semibold text-slate-200 block">
                  {selectedItem.model_used}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-500 block">Processing Time</span>
                <span className="font-mono text-slate-200 block">
                  {selectedItem.processing_time_ms} ms
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-500 block">Timestamp</span>
                <span className="text-slate-200 block">
                  {selectedItem.created_at || 'Just now'}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Clear All Confirmation Modal */}
      <Modal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        title="Clear All Analysis History"
      >
        <div className="space-y-4 text-sm text-slate-300">
          <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/30 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-rose-200">Delete All History Logs?</p>
              <p className="text-xs text-rose-300/80 mt-1">
                This will purge all past analysis records from the SQLite database. Registered faces will remain untouched.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setShowClearConfirm(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleClearAll}
              disabled={clearing}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition flex items-center gap-2"
            >
              {clearing ? (
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
              <span>Purge All Logs</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
