import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import PatientCallCard from "./PatientCard";
import { HubConnectionState } from "@microsoft/signalr";
import { connection } from "../utils/signalr";
const [soundEnabled, setSoundEnabled] = useState(false);

// Helper to format time as HH:MM AM/PM
const formatTime = (date: Date) =>
  date
    .toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    .replace(/^0/, "");

interface QueueItem {
  urn: string;
  room: string;
  callTime?: string;
}

const unlockAudio = () => {
  const audio = new Audio("/ding.mp3");
  audio.play().catch(() => {});
};

useEffect(() => {
  const handleFirstClick = () => {
    setSoundEnabled(true);
    const audio = new Audio("./ding.mp3");
    audio.play().catch(() => {});
    window.removeEventListener("click", handleFirstClick);
  };

  window.addEventListener("click", handleFirstClick);
  console.log("Sound enabled:", soundEnabled);

  return () => window.removeEventListener("click", handleFirstClick);
}, []);

const Dashboard: React.FC = () => {
  const initialQueue: QueueItem[] = Array.from({ length: 15 }, (_, i) => ({
    urn: `54663${i + 1}`,
    room: `${i + 1}`,
    callTime: formatTime(new Date()),
  }));

  const [queue, setQueue] = useState<QueueItem[]>(initialQueue);
  const [current, setCurrent] = useState<QueueItem | null>(initialQueue[0]);
  const [phase, setPhase] = useState<"" | "enter" | "pause" | "exit">("");
  const [positionY, setPositionY] = useState(-200);
  const [animating, setAnimating] = useState(false);

  const callNext = () => {
    if (!queue.length || phase !== "") return;
    const [next, ...rest] = queue;
    setQueue(rest);
    setCurrent(next);
    setAnimating(true);
    setPhase("enter");
    setPositionY(-200);
    unlockAudio();
  };

  useEffect(() => {
    if (phase === "enter") {
      setPositionY(0);
      setTimeout(() => setPhase("pause"), 500);
    } else if (phase === "pause") {
      setTimeout(() => {
        setPhase("exit");
        setPositionY(-200);
      }, 2500);
      setTimeout(() => setAnimating(false), 2500);
    } else if (phase === "exit") {
      setTimeout(() => setPhase(""), 500);
    }
  }, [phase]);

  useEffect(() => {
    if (connection.state === HubConnectionState.Disconnected) {
      connection
        .start()
        .catch((err) => console.error("SignalR Connection Error:", err));
    }

    connection.on("ReceiveData", (data: any) => {
      unlockAudio();
      console.log("Received from SignalR:", data);
    });

    return () => {
      if (connection.state === HubConnectionState.Connected) {
        connection.stop();
      }
    };
  }, []);

  return (
    <div className="w-screen h-screen bg-gray-50 p-20 relative overflow-hidden flex flex-col">
      {phase === "pause" && current && (
        <motion.div
          animate={{ y: positionY }}
          transition={{ type: "spring", duration: 2 }}
          className="absolute inset-0 z-50 flex justify-center items-center"
        >
          <PatientCallCard
            clinicNumber={current.room}
            medicalRecord={current.urn}
            callTime={current.callTime ?? formatTime(new Date())}
            size="large"
          />
        </motion.div>
      )}

      {/* Main area (shows nothing if animating) */}
      {phase === "" && current && (
        <div className="h-36 mb-4 flex justify-center items-center">
          <div className="w-full flex justify-center">
            <PatientCallCard
              clinicNumber={current.room}
              medicalRecord={current.urn}
              callTime={current.callTime ?? formatTime(new Date())}
              size="large"
            />
          </div>
        </div>
      )}

      {/* Overlay during animation */}
      {animating && (
        <div className="absolute inset-0 bg-white opacity-90 z-40 pointer-events-none" />
      )}

      {/* Queue Grid */}
      <div className="flex-1 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 mt-10 gap-6 overflow-auto z-0">
        {queue.map((c) => (
          <div key={c.urn} className="flex justify-center items-center">
            <PatientCallCard
              clinicNumber={c.room}
              medicalRecord={c.urn}
              callTime={c.callTime ?? formatTime(new Date())}
              size="small"
            />
          </div>
        ))}
      </div>

      {/* Call Next Button */}
      <button
        onClick={callNext}
        className="absolute bottom-6 right-6 bg-teal-600 text-white px-4 py-2 rounded-full shadow-lg z-50"
      >
        Call Next
      </button>
    </div>
  );
};

export default Dashboard;
