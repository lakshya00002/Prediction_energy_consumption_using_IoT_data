"use client";

import { useState, useEffect } from "react";
import { predictionApi, PredictionResponse, HistoryEntry } from "@/lib/api";
import StatsCard from "./StatsCard";

export default function PredictionDashboard() {
  const [pincode, setPincode] = useState("110001");
  const today = new Date().toISOString().split("T")[0];
  const now = new Date();
  const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dateTimeError, setDateTimeError] = useState<string | null>(null);
  const [recentHistory, setRecentHistory] = useState<HistoryEntry[]>([]);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [stats, setStats] = useState({
    totalPredictions: 0,
    avgPrediction: 0,
    maxPrediction: 0,
    minPrediction: 0,
  });

  useEffect(() => {
    loadRecentHistory();
  }, []);

  const loadRecentHistory = async () => {
    try {
      const history = await predictionApi.getHistory();
      console.log("This is history", history);
      setRecentHistory(history.slice(0, 10));

      if (history.length > 0) {
        const predictions = history.map((h) => h.prediction);
        setStats({
          totalPredictions: history.length,
          avgPrediction:
            predictions.reduce((a, b) => a + b, 0) / predictions.length,
          maxPrediction: Math.max(...predictions),
          minPrediction: Math.min(...predictions),
        });
      }
    } catch (err) {
      console.error("Failed to load history:", err);
    }
  };

  const validateDateTime = (
    selectedDate: string,
    selectedTime: string
  ): boolean => {
    if (!selectedDate || !selectedTime) {
      setDateTimeError(null); // Clear error if fields are empty
      return true; // Allow empty, will be caught by required validation
    }

    const now = new Date();
    now.setSeconds(0, 0); // Reset seconds and milliseconds for accurate comparison

    const selectedDateTime = new Date(`${selectedDate}T${selectedTime}`);
    selectedDateTime.setSeconds(0, 0);

    // Check if selected datetime is in the past
    if (selectedDateTime < now) {
      setDateTimeError(
        "⚠️ Please select a current or future date and time. Past dates/times are not allowed for predictions."
      );
      return false;
    }

    setDateTimeError(null);
    return true;
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setDate(newDate);
    if (time) {
      validateDateTime(newDate, time);
    }
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    setTime(newTime);
    if (date) {
      validateDateTime(date, newTime);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate date and time before submitting
    if (!validateDateTime(date, time)) {
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setDateTimeError(null);

    try {
      const response = await predictionApi.predict({
        pincode,
        date,
        time,
      });
      setResult(response);
      console.log("This is response", response);
      // Reload history after prediction
      setTimeout(() => loadRecentHistory(), 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this prediction?")) {
      return;
    }

    setDeletingId(id);
    try {
      await predictionApi.deletePrediction(id);
      // Remove the deleted item from the list and reload
      setRecentHistory(recentHistory.filter((item) => item.id !== id));
      // Reload history to update stats
      setTimeout(() => loadRecentHistory(), 300);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete prediction");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Prediction Form Section */}
      <div className="card">
        <h2 className="text-2xl font-bold text-white mb-6">
          Energy Consumption Prediction
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="pincode"
                className="block text-sm font-medium text-slate-300 mb-2"
              >
                Pincode
              </label>
              <input
                type="text"
                id="pincode"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full px-4 py-2 rounded-lg input-dark"
                placeholder="110001"
                required
              />
            </div>

            <div>
              <label
                htmlFor="date"
                className="block text-sm font-medium text-slate-300 mb-2"
              >
                Date
              </label>
              <input
                type="date"
                id="date"
                value={date}
                min={today}
                onChange={handleDateChange}
                className="w-full px-4 py-2 rounded-lg input-dark"
                required
              />
            </div>

            <div>
              <label
                htmlFor="time"
                className="block text-sm font-medium text-slate-300 mb-2"
              >
                Time (HH:mm)
              </label>
              <input
                type="time"
                id="time"
                value={time}
                onChange={handleTimeChange}
                className="w-full px-4 py-2 rounded-lg input-dark"
                required
              />
              {date === today && (
                <p className="text-xs text-slate-400 mt-1">
                  Minimum time: {currentTime} (current time)
                </p>
              )}
            </div>
          </div>

          {dateTimeError && (
            <div className="p-4 bg-yellow-900/30 border border-yellow-700 text-yellow-300 rounded-lg">
              <p className="font-semibold">⚠️ Validation Error:</p>
              <p>{dateTimeError}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !!dateTimeError}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-blue-400 disabled:cursor-not-allowed"
          >
            {loading ? "Predicting..." : "Predict Energy Consumption"}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-4 bg-red-900/30 border border-red-700 text-red-300 rounded-lg">
            <p className="font-semibold">Error:</p>
            <p>{error}</p>
          </div>
        )}

        {result && (
          <div className="mt-6 p-6 bg-green-900/20 border border-green-700 rounded-lg">
            <h3 className="text-xl font-semibold text-white mb-4">
              Prediction Result
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-300">
                  Predicted Energy Consumption:
                </span>
                <span className="text-4xl font-bold text-green-400">
                  {result.prediction.toFixed(2)} kWh
                </span>
              </div>
              <div className="flex justify-between text-sm text-slate-400">
                <span>Timestamp:</span>
                <span>{new Date(result.timestamp).toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatsCard
          title="Total Predictions"
          value={stats.totalPredictions}
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="lucide lucide-calculator-icon lucide-calculator"
            >
              <rect width="16" height="20" x="4" y="2" rx="2" />
              <line x1="8" x2="16" y1="6" y2="6" />
              <line x1="16" x2="16" y1="14" y2="18" />
              <path d="M16 10h.01" />
              <path d="M12 10h.01" />
              <path d="M8 10h.01" />
              <path d="M12 14h.01" />
              <path d="M8 14h.01" />
              <path d="M12 18h.01" />
              <path d="M8 18h.01" />
            </svg>
          }
        />
        <StatsCard
          title="Average Consumption"
          value={`${stats.avgPrediction.toFixed(2)} kWh`}
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="lucide lucide-plug-zap-icon lucide-plug-zap"
            >
              <path d="M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z" />
              <path d="m2 22 3-3" />
              <path d="M7.5 13.5 10 11" />
              <path d="M10.5 16.5 13 14" />
              <path d="m18 3-4 4h6l-4 4" />
            </svg>
          }
        />
        <StatsCard
          title="Maximum"
          value={`${stats.maxPrediction.toFixed(2)} kWh`}
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="lucide lucide-arrow-up-wide-narrow-icon lucide-arrow-up-wide-narrow"
            >
              <path d="m3 8 4-4 4 4" />
              <path d="M7 4v16" />
              <path d="M11 12h10" />
              <path d="M11 16h7" />
              <path d="M11 20h4" />
            </svg>
          }
        />
        <StatsCard
          title="Minimum"
          value={`${stats.minPrediction.toFixed(2)} kWh`}
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="lucide lucide-arrow-down-wide-narrow-icon lucide-arrow-down-wide-narrow"
            >
              <path d="m3 16 4 4 4-4" />
              <path d="M7 20V4" />
              <path d="M11 4h10" />
              <path d="M11 8h7" />
              <path d="M11 12h4" />
            </svg>
          }
        />
      </div>

      {/* Recent Predictions */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Recent Predictions</h2>
          <button
            onClick={loadRecentHistory}
            className="text-sm text-blue-400 hover:text-blue-300"
          >
            Refresh
          </button>
        </div>

        {recentHistory.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            No predictions yet. Make your first prediction above!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">
                    Pincode
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">
                    Date & Time
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">
                    Prediction (kWh)
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">
                    Created
                  </th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-slate-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentHistory.map((entry) => (
                  <tr
                    key={entry.id}
                    className="border-b border-slate-700/50 hover:bg-slate-700/30"
                  >
                    <td className="py-3 px-4 text-slate-300">
                      {entry.pincode}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {new Date(entry.datetime).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-green-400 font-semibold">
                      {entry.prediction.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-slate-400 text-sm">
                      {new Date(entry.created_at + "Z").toLocaleString(
                        "en-IN",
                        {
                          timeZone: "Asia/Kolkata",
                        }
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleDelete(entry.id)}
                        disabled={deletingId === entry.id}
                        className="text-red-400 hover:text-red-300 hover:bg-red-900/20 p-2 rounded transition disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Delete prediction"
                      >
                        {deletingId === entry.id ? (
                          <svg
                            className="w-5 h-5 animate-spin"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="w-5 h-5"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
