"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AskPage() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [tableData, setTableData] = useState<{ [key: string]: string[] }>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" } | null>(null);

  const handleAsk = async () => {
    if (!question.trim()) return;

    setLoading(true);
    setError("");
    setTableData({});
    setSortConfig(null);

    try {
      const res = await fetch("http://localhost:5000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) {
        setError(`Backend error: ${res.status}`);
        return;
      }

      const result = await res.json();

      if (result.status === "success") {
        setTableData(result.table);
      } else {
        setError("Something went wrong. Try again.");
      }
    } catch (err) {
      setError("Failed to fetch. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key: string) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig?.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });

    const sorted = [...tableData[key]].sort((a, b) =>
      direction === "asc" ? a.localeCompare(b) : b.localeCompare(a)
    );

    setTableData({ ...tableData, [key]: sorted });
  };

  const maxRows = Math.max(...Object.values(tableData).map((col) => col.length), 0);

  return (
    <main className="min-h-screen px-6 py-8 bg-gradient-to-tr from-blue-800 via-indigo-900 to-purple-900 text-white flex flex-col items-center space-y-8">
      
      {/* Navigation Buttons */}
      <div className="w-full flex justify-between max-w-5xl">
        <button
          onClick={() => router.push("/")}
          className="bg-gray-300 hover:bg-gray-400 text-gray-900 font-semibold px-4 py-2 rounded-lg transition"
        >
          ← Back
        </button>
        <button
          onClick={() => router.push("/query")}
          className="bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg transition"
        >
          Go to Query Page →
        </button>
      </div>

      {/* Hero / Instructions */}
      <div className="text-center max-w-3xl space-y-3">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white">
          Ask Your Database <span className="text-yellow-400">Anything</span>
        </h1>
        <p className="text-gray-200 text-base md:text-lg leading-relaxed">
          Type your question in plain English and get instant results from your database.
          <span className="font-medium text-white"> Examples:</span> "Top 5 actors", "Actors and movies released in 2020".
        </p>
      </div>

      {/* Input Section */}
      <div className="w-full max-w-xl flex flex-col md:flex-row gap-4">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask something..."
          className="flex-1 px-4 py-3 rounded-lg border border-yellow-400 bg-yellow-50/10 placeholder-yellow-200
            focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition text-white"
        />
        <button
          onClick={handleAsk}
          disabled={loading}
          className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold px-6 py-3 rounded-lg
            focus:ring-4 focus:ring-yellow-300 transition disabled:opacity-50"
        >
          {loading ? "Loading..." : "Ask"}
        </button>
      </div>

      {/* Error */}
      {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      
      {/* Results Table */}
      {Object.keys(tableData).length > 0 && (
        <div className="w-full overflow-auto rounded-lg shadow-lg bg-white text-gray-900 border border-gray-300">
          <table className="border-collapse table-auto w-max min-w-full">
            <thead className="sticky top-0 bg-gray-700 text-white z-10">
              <tr>
                <th className="px-2 py-2 border-r border-gray-400 text-left text-sm font-bold sticky left-0 bg-gray-700 z-20">
                  #
                </th>
                {Object.keys(tableData).map((col) => (
                  <th
                    key={col}
                    onClick={() => handleSort(col)}
                    className="px-4 py-2 border-r border-gray-400 text-left text-sm font-bold cursor-pointer hover:bg-gray-600 transition select-none"
                  >
                    {col} {sortConfig?.key === col ? (sortConfig.direction === "asc" ? "▲" : "▼") : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...Array(maxRows)].map((_, rowIdx) => (
                <tr
                  key={rowIdx}
                  className={`hover:bg-gray-400 ${rowIdx % 2 === 0 ? "bg-gray-50" : "bg-gray-100"}`}
                >
                  <td className="px-2 py-2 border-r border-gray-400 text-sm font-medium sticky left-0 bg-gray-50 z-10">
                    {rowIdx + 1}
                  </td>
                  {Object.keys(tableData).map((col) => (
                    <td key={col} className="px-4 py-2 border-r border-gray-400 text-sm">
                      {tableData[col][rowIdx] || ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}









