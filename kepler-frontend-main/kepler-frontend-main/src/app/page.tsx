"use client";
import { useState, useEffect } from "react";

interface KeplerObject {
  kepoi_name: string;
  features: number[];
}

export default function HomePage() {
  const [keplerObjects, setKeplerObjects] = useState<KeplerObject[]>([]);
  const [selectedObject, setSelectedObject] = useState<string>("");
  const [prediction, setPrediction] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/kepler_data.json")
      .then(res => res.json())
      .then(data => setKeplerObjects(data));
  }, []);

  const handlePredict = async () => {
    if (!selectedObject) return alert("Please select a Kepler object!");

    const obj = keplerObjects.find(o => o.kepoi_name === selectedObject);
    if (!obj) return alert("Selected object not found!");

    setLoading(true);
    try {
      const res = await fetch("https://kepler-backend-tg8i.onrender.com/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ features: obj.features }),
      });

      const data = await res.json();
      setPrediction(data.prediction);
    } catch (err) {
      alert("Error connecting to backend!");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-black to-gray-800 flex items-center justify-center p-4 text-white">
      <div className="max-w-3xl w-full bg-gray-900 bg-opacity-80 p-10 rounded-2xl shadow-2xl border border-gray-700 backdrop-blur-md">
        <h1 className="text-4xl font-bold mb-6 text-center text-purple-400">Exoplanet Predictor</h1>

        <label className="block mb-2 font-medium text-gray-300">Select Kepler Object:</label>
        <select
          className="w-full p-3 border border-gray-600 bg-gray-800 text-white rounded-lg mb-6 focus:outline-none focus:ring-2 focus:ring-purple-500"
          value={selectedObject}
          onChange={(e) => setSelectedObject(e.target.value)}
        >
          <option value="">-- Select --</option>
          {keplerObjects.map(obj => (
            <option key={obj.kepoi_name} value={obj.kepoi_name} className="bg-gray-800 text-white">
              {obj.kepoi_name}
            </option>
          ))}
        </select>

        <button
          onClick={handlePredict}
          disabled={loading}
          className="w-full bg-purple-600 text-white font-bold py-3 rounded-lg hover:bg-purple-700 transition-colors duration-300 mb-6"
        >
          {loading ? "Predicting..." : "Predict"}
        </button>

        {prediction && (
          <div className="mt-6 p-4 bg-purple-800 text-purple-200 font-semibold rounded-lg text-center text-xl">
            Prediction: {prediction}
          </div>
        )}
      </div>
    </div>
  );
}
