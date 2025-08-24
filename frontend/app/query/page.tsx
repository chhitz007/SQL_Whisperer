"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function QueryPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  // Check if DB is connected
  useEffect(() => {
    const connected = sessionStorage.getItem("dbConnected");
    if (!connected) {
      alert("Please connect to your database first!");
      window.location.href = "/";
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("http://localhost:5000/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      const data = await res.json();

      if (data.status === "success") {
        setResult(data.result);
      } else {
        setError(data.message || "Query failed.");
      }
    } catch (err) {
      setError("Error connecting to backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-6 bg-gray-900 text-white flex flex-col items-center">
      {/* Header with navigation */}
      <div className="w-full max-w-5xl flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Write Raw SQL Query</h1>
        <button
          onClick={() => router.push("/ask")}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold transition"
        >
          Go to Ask Page
        </button>
      </div>

      {/* Query Form */}
      <form onSubmit={handleSubmit} className="w-full max-w-3xl space-y-4">
        <textarea
          className="w-full p-20 rounded-lg bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          rows={6}
          placeholder="Write your SQL query here..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-yellow-400 text-gray-900 py-3 px-6 rounded-lg font-semibold hover:bg-yellow-500 transition disabled:opacity-50"
        >
          {loading ? "Executing..." : "Run Query"}
        </button>
      </form>

      {/* Error Message */}
      {error && <p className="text-red-400 mt-4">{error}</p>}

      {/* Query Results */}
      {result && Array.isArray(result) && result.length > 0 && (
        <div className="overflow-x-auto mt-6 w-full max-w-5xl">
          <table className="min-w-full bg-gray-800 rounded-lg overflow-hidden">
            <thead className="bg-gray-700">
              <tr>
                {Object.keys(result[0]).map((col) => (
                  <th key={col} className="px-4 py-2 text-left">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.map((row: any, i: number) => (
                <tr key={i} className="border-t border-gray-700">
                  {Object.values(row).map((val, idx) => (
                    <td key={idx} className="px-4 py-2">
                      {val !== null && val !== undefined ? String(val) : ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Success Message for non-SELECT queries */}
      {result && !Array.isArray(result) && result.message && (
        <p className="mt-4 text-green-400">{result.message}</p>
      )}
    </main>
  );
}