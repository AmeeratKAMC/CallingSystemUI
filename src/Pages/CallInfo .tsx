import { useEffect, useState } from "react";
import { connection } from "../utils/signalr";
import PatientCallCard from "./PatientCard";
import { motion } from "framer-motion";
import Header from "../utils/Header";
import { getCLS } from "web-vitals";

interface CallInfo {
  mrn: string;
  room: string;
  action: string;
  updateDateTime: string;
}

const NUM_COLS = 4;
const NUM_ROWS = 4;

const CallDashboard = () => {
  const [calls, setCalls] = useState<CallInfo[]>([]);
  const latestCall =
    calls
      .filter((c) => c.action.toLowerCase() !== "arrived")
      .sort(
        (a, b) =>
          new Date(b.updateDateTime).getTime() -
          new Date(a.updateDateTime).getTime()
      )[0] || null;

  const [currentSet, setCurrentSet] = useState(1);

  const visibleCalls = calls.slice(0, 33);
  const firstSet = visibleCalls.slice(0, 16);
  const secondSet = visibleCalls.slice(16, 32);
  const displaySet = currentSet === 1 ? firstSet : secondSet;
  const [isBlinking, setIsBlinking] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [previousMrn, setPreviousMrn] = useState<string | null>(null);

  useEffect(() => {
    fetch("https://ruh-tcreport.sfh.med.sa:9090/api/calls")
      .then((res) => res.json())
      .then((data) => setCalls(data))
      .catch((err) => console.error("Initial load error:", err));
    console.log(calls);
  }, []);

  useEffect(() => {
    if (calls.length <= 17) return;

    const interval = setInterval(() => {
      setCurrentSet((prev) => (prev === 1 ? 2 : 1));
    }, 10000);

    return () => clearInterval(interval);
  }, [calls]);

  useEffect(() => {
    if (connection.state === "Disconnected") {
      connection.start().catch((err) => console.error(err));
    }
    connection.on("ReceiveCallData", (data: CallInfo[]) => {
      console.log(data);
      setCalls(data);
      setCurrentSet(1);
    });
    return () => {
      connection.off("ReceiveCallData");
    };
  }, []);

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

  useEffect(() => {
    if (
      latestCall &&
      latestCall.action !== "Arrived" &&
      soundEnabled &&
      latestCall.mrn !== previousMrn
    ) {
      const audio = new Audio("./ding.mp3");
      audio.play().catch(() => {});
      setPreviousMrn(latestCall.mrn);
    }
  }, [latestCall, soundEnabled]);

  const cellPositions: { row: number; col: number }[] = [];
  for (let row = 0; row < NUM_ROWS; row++) {
    for (let col = NUM_COLS - 1; col >= 0; col--) {
      // if ((col === 3 || col === 4) && (row === 0 || row === 1)) continue;
      cellPositions.push({ row, col });
    }
  }

  const grid: (CallInfo | null)[][] = Array.from({ length: NUM_ROWS }, () =>
    Array(NUM_COLS).fill(null)
  );
  displaySet.forEach((call, idx) => {
    const pos = cellPositions[idx];
    if (pos) grid[pos.row][pos.col] = call;
  });

  useEffect(() => {
    setIsBlinking(true);
    const timer = setTimeout(() => setIsBlinking(false), 5000);
    return () => clearTimeout(timer);
  }, [latestCall?.mrn]);

  return (
    <div className="bg-[#b9b9b9] p-5 h-screen">
      <Header heading="قائمة استدعاء المرضى" />

      <table
        className="w-full  bg-transparent"
        style={{
          borderCollapse: "collapse",
          tableLayout: "fixed",
        }}
      >
        <tbody>
          {Array.from({ length: NUM_ROWS }).map((_, rowIdx) => (
            <tr key={rowIdx}>
              {Array.from({ length: NUM_COLS }).map((_, colIdx) => {
                const call = grid[rowIdx][colIdx];
                const isLatest =
                  call?.mrn === latestCall?.mrn &&
                  call?.action.toLowerCase() !== "arrived" &&
                  displaySet.some((c) => c.mrn === latestCall?.mrn);

                return (
                  <td key={colIdx} className="p-2 border border-gray-300">
                    {call ? (
                      <motion.div
                        className="flex items-center justify-center"
                        animate={
                          isLatest && isBlinking
                            ? { opacity: [1, 0.2, 1] }
                            : { opacity: 1 }
                        }
                        transition={
                          isLatest && isBlinking
                            ? { duration: 1, repeat: Infinity }
                            : { duration: 0.2, repeat: 0 }
                        }
                      >
                        <div
                          className="overflow-hidden"
                          style={{
                            width: "24vw",
                            height: "20vh",
                          }}
                        >
                          <PatientCallCard
                            clinicNumber={
                              call.action.toLowerCase() === "arrived"
                                ? "منطقة الإنتظار "
                                : call.room
                            }
                            medicalRecord={call.mrn}
                            callTime={call.updateDateTime}
                            size="small"
                          />
                        </div>
                      </motion.div>
                    ) : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CallDashboard;
