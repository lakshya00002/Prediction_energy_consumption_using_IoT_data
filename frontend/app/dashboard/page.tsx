import PredictionDashboard from '@/components/PredictionDashboard';

export default function DashboardPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-slate-400">
          Monitor and predict energy consumption
        </p>
      </div>
      <PredictionDashboard />
    </div>
  );
}

