import React, { useEffect, useState } from "react";

type PatientStatus = "Arrived" | "Ready for Vitals" | "Ready for Doctor";

type Patient = {
  urn: string;
  name: string;
  status: PatientStatus;
  room?: string;
};

const statusColors: Record<PatientStatus, string> = {
  Arrived: "bg-yellow-100 text-yellow-800",
  "Ready for Vitals": "bg-blue-100 text-blue-800",
  "Ready for Doctor": "bg-green-100 text-green-800",
};

const PatientMonitor: React.FC<{ patients: Patient[] }> = ({ patients }) => {
  const [highlighted, setHighlighted] = useState<Patient | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);

  useEffect(() => {
    const handleFirstClick = () => {
      const audio = new Audio("/ding.mp3");
      audio.play().catch(() => {});
      setSoundEnabled(true);
      window.removeEventListener("click", handleFirstClick);
    };

    window.addEventListener("click", handleFirstClick);

    return () => window.removeEventListener("click", handleFirstClick);
  }, []);

  useEffect(() => {
    const latest = patients.find(
      (p) => p.status === "Ready for Vitals" || p.status === "Ready for Doctor"
    );

    if (latest && latest.urn !== highlighted?.urn) {
      if (soundEnabled) {
        const audio = new Audio("/ding.mp3");
        audio.play();
      }

      setHighlighted(latest);
      const timeout = setTimeout(() => setHighlighted(null), 10000);
      return () => clearTimeout(timeout);
    }
  }, [patients, soundEnabled]);

  const remaining = highlighted
    ? patients.filter((p) => p.urn !== highlighted.urn)
    : patients;

  return (
    <>
      <div className="p-6">
        {" "}
        {highlighted && (
          <div className="mb-8 flex justify-center">
            <div className="animate-pulse bg-white rounded-xl shadow-xl p-6 w-full max-w-md border-4 border-indigo-500">
              <div className="text-center text-xl font-bold text-gray-700">
                {highlighted.name}
              </div>
              <div className="text-center text-sm text-gray-500">
                URN: {highlighted.urn}
              </div>
              <div
                className={`mt-2 text-center px-3 py-1 rounded-full text-sm font-medium w-fit mx-auto ${
                  statusColors[highlighted.status]
                }`}
              >
                {highlighted.status}
              </div>
              {highlighted.room && (
                <div className="text-center text-sm mt-2 text-indigo-600 font-semibold">
                  Room: {highlighted.room}
                </div>
              )}
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {remaining.map((p) => (
            <div
              key={p.urn}
              className="bg-white rounded-xl shadow p-4 flex flex-col justify-between"
            >
              <div className="text-lg font-semibold text-gray-700">
                {p.name}
              </div>
              <div className="text-sm text-gray-500">URN: {p.urn}</div>
              <div
                className={`mt-2 px-3 py-1 rounded-full text-sm font-medium w-fit ${
                  statusColors[p.status]
                }`}
              >
                {p.status}
              </div>
              {p.room && (
                <div className="mt-2 text-sm text-indigo-600 font-semibold">
                  Room: {p.room}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default PatientMonitor;
