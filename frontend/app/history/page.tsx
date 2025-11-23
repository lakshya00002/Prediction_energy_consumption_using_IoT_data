import HistoryTable from '@/components/HistoryTable';

export default function HistoryPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white mb-2">Prediction History</h1>
        <p className="text-slate-400">
          View the last 50 energy consumption predictions
        </p>
      </div>
      <HistoryTable />
    </div>
  );
}

