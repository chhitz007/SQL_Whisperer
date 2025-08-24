"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    host: "",
    port: "",
    user: "",
    password: "",
    dbname: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showChoice, setShowChoice] = useState(false); // Show popup after connect

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:5000/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (data.status === "success") {
        // Save DB connection info for next pages
        sessionStorage.setItem("dbConnected", "true");
        sessionStorage.setItem("dbInfo", JSON.stringify(formData));

        // Show popup for Ask or Query choice
        setShowChoice(true);
      } else {
        setError(data.message || "Failed to connect. Try again.");
      }
    } catch (err) {
      setError("Error connecting to backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen px-6 bg-gradient-to-tr from-blue-900 via-indigo-900 to-purple-900 text-white space-y-10">

      {/* Hero Section */}
      <div className="text-center max-w-3xl space-y-4">
        <h1 className="text-5xl md:text-6xl font-extrabold">
          SQL <span className="text-yellow-400">Whisperer</span>
        </h1>
        <h2 className="text-2xl md:text-3xl font-semibold text-gray-200">
          Natural Language Database Explorer
        </h2>
        <p className="text-gray-300 text-base md:text-lg leading-relaxed">
          Connect to any PostgreSQL database and fetch insights instantly by typing in <span className="font-medium text-white">plain English</span>. 
          No SQL knowledge required — SQL Whisperer converts your questions into SQL queries and displays results in a clean, interactive table.
        </p>
      </div>

      {/* Connection Form */}
      <form onSubmit={handleSubmit} className="w-full max-w-lg space-y-5 bg-white/10 backdrop-blur-md rounded-xl p-6 shadow-lg border border-gray-700">

        {["host", "port", "user", "password", "dbname"].map((field) => (
          <div key={field} className="flex flex-col">
            <label className="text-sm font-medium text-gray-200 mb-1 capitalize">{field}</label>
            <input
              type={field === "password" ? "password" : "text"}
              name={field}
              value={(formData as any)[field]}
              onChange={handleChange}
              required
              className="px-4 py-3 text-sm rounded-lg border border-yellow-400 text-white bg-gray-900/30 placeholder-yellow-300
                focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition hover:shadow-lg"
              placeholder={`Enter ${field}`}
            />
          </div>
        ))}

        {error && <p className="text-red-400 text-sm text-center font-medium">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-yellow-400 text-gray-900 font-semibold py-3 rounded-lg 
            hover:bg-yellow-500 focus:ring-4 focus:ring-yellow-300 transition disabled:opacity-50"
        >
          {loading ? "Connecting..." : "Connect & Continue"}
        </button>
      </form>

      {/* Small Help Text */}
      <p className="text-xs text-gray-400 text-center max-w-md">
        Your credentials are used only to establish a secure session with your database. They are never stored or shared.
      </p>

      {/* Choice Popup after successful DB connection */}
      {showChoice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-8 rounded-2xl shadow-lg w-96 space-y-6">
            <h2 className="text-2xl font-bold text-center">Choose How to Query</h2>
            <p className="text-gray-300 text-sm text-center">
              Do you want to ask in plain English or write raw SQL?
            </p>
            <div className="flex flex-col gap-4 mt-6">
              <button
                onClick={() => router.push("/ask")}
                className="w-full bg-blue-500 hover:bg-blue-600 py-3 rounded-lg font-semibold text-lg"
              >
                Ask in English
              </button>
              <button
                onClick={() => router.push("/query")}
                className="w-full bg-yellow-400 hover:bg-yellow-500 py-3 rounded-lg font-semibold text-lg text-gray-900"
              >
                Write Raw SQL
              </button>
              <button
                onClick={() => setShowChoice(false)}
                className="w-full text-gray-400 hover:text-white py-2 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}

