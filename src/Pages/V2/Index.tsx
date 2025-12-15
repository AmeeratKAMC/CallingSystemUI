import React, { useState, useEffect } from "react";
import useLiveClock from "../../utils/LiveClock";
import { connection } from "../../utils/signalr";
import { HubConnectionState } from "@microsoft/signalr";
//import NestedCard from "../../utils/Card";

type PatientCall = {
  URN: string;
  name: string;
  type: "vitals" | "doctor";
  clinicNumber?: string;
  timestamp: number;
};

const App = () => {
  const [calledPatients, setCalledPatients] = useState<PatientCall[]>([]);

  // Cleanup interval for removing old calls
  //   useEffect(() => {
  //     const interval = setInterval(() => {
  //       setCalledPatients((prev) =>
  //         prev.filter((p) => Date.now() - p.timestamp < 30000)
  //       );
  //     }, 2000);
  //     return () => clearInterval(interval);
  //   }, []);

  useEffect(() => {
    if (connection.state === HubConnectionState.Disconnected) {
      connection
        .start()
        .catch((err) => console.error("SignalR Connection Error:", err));
    }

    const handler = (data: any[]) => {
      const updatedCalls: PatientCall[] = data.map((item: any) => {
        const type: "vitals" | "doctor" =
          item.action === "Vitals" ? "vitals" : "doctor";
        return {
          URN: `${item.QueueNumber}-${item.updateDateTime}`,
          name: `URN: ${item.QueueNumber}`,
          type,
          clinicNumber: item.clinicNumber,
          timestamp: Date.now(),
        };
      });

      setCalledPatients((prev) => {
        const updatedURNs = updatedCalls.map((p) => p.URN);
        const filteredPrev = prev.filter((p) => updatedURNs.includes(p.URN));
        const merged = updatedCalls.map((call) => {
          const existing = filteredPrev.find((p) => p.URN === call.URN);
          return existing
            ? { ...existing, ...call, timestamp: Date.now() }
            : call;
        });
        return merged;
      });

      if (updatedCalls.length > 0) playChime();
    };

    connection.on("ReceiveCallData", handler);

    return () => {
      connection.off("ReceiveCallData", handler);
      if (connection.state === HubConnectionState.Connected) {
        connection.stop();
      }
    };
  }, []);

  function playChime() {
    const audioCtx = new (window.AudioContext ||
      (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
    oscillator.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.5);
  }

  const maxTimestamp = Math.max(...calledPatients.map((p) => p.timestamp), 0);
  const now = useLiveClock();

  useEffect(() => {
    fetch("https://ruh-tcreport.sfh.med.sa:9090/api/calls")
      .then((res) => res.json())
      .then((data) => {
        const existingCalls: PatientCall[] = data.map((item: any) => {
          const type: "vitals" | "doctor" =
            item.action === "Vitals" ? "vitals" : "doctor";
          return {
            URN: `${item.QueueNumber}-${item.updateDateTime}`,
            name: `URN: ${item.QueueNumber}`,
            type,
            clinicNumber: item.clinicNumber,
            timestamp: Date.now(),
          };
        });
        setCalledPatients(existingCalls);
        console.log("Loaded existing calls:", existingCalls);
      })
      .catch((err) => console.error("Initial load error:", err));
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col p-8">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-6xl font-bold">OPD Calling System</h1>
        <div className="flex items-center gap-4">
          <span className="text-5xl font-bold">
            {now.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: true,
            })}
          </span>
        </div>
      </header>
      <main className="flex-1 flex gap-8">
        <div className="flex-1 bg-gray-800 rounded-xl p-6">
          <h2 className="text-5xl text-blue-400 mb-4">Vitals Call</h2>
          {calledPatients
            .filter((p) => p.type === "vitals")
            .map((patient) => (
              <div
                key={patient.URN}
                className={`p-4 mb-4 rounded-lg border-2 border-blue-400 bg-gray-700 flex flex-col ${
                  patient.timestamp === maxTimestamp
                    ? "animate-pulse bg-blue-900"
                    : ""
                }`}
              >
                <span className="text-5xl">{patient.name}</span>
                <span className="text-4xl">
                  Please Visit room # {patient.clinicNumber}
                </span>
              </div>
            ))}
        </div>
        <div className="flex-1 bg-gray-800 rounded-xl p-6">
          <h2 className="text-5xl text-green-400 mb-4">Doctor Call</h2>
          {calledPatients
            .filter((p) => p.type === "doctor")
            .map((patient) => (
              <div
                key={patient.URN}
                className={`p-4 mb-4 rounded-lg border-2 border-green-400 bg-gray-700 flex flex-col ${
                  patient.timestamp === maxTimestamp
                    ? "animate-pulse bg-green-900"
                    : ""
                }`}
              >
                <span className="absolute top-2 right-4 text-sm text-gray-300">
                  {new Date(patient.timestamp).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: true,
                  })}
                </span>
                <span className="text-5xl">{patient.name}</span>
                <span className="text-4xl">
                  Please proceed to {patient.clinicNumber}
                </span>
              </div>
            ))}
        </div>
      </main>
      <footer className="mt-8 text-4xl text-center">
        <div>Wait for your URN to be called</div>
      </footer>
    </div>
  );
};

export default App;
