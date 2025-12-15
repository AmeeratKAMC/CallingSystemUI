import React, { useEffect, useState, useRef } from "react";
import { connection } from "../../utils/signalr";
import { HubConnectionState } from "@microsoft/signalr";

type PatientCall = {
  URN: string;
  clinicNumber: string;
  timestamp: number;
  action: string;
};

const RedesignedTicketDisplay: React.FC = () => {
  const [calls, setCalls] = useState<PatientCall[]>([]);
  const prevCallsRef = useRef<PatientCall[]>([]);
  const [topCall, setTopCall] = useState<PatientCall | null>(null);
  const [animateTop, setAnimateTop] = useState(false);
  const queueRef = useRef<PatientCall[]>([]);
  const isProcessingRef = useRef(false);

  useEffect(() => {
    fetch("https://ruh-tcreport.sfh.med.sa:9090/api/calls")
      .then((res) => res.json())
      .then((data) => {
        const mapped = data.map((item: any) => ({
          URN: item.queueNumber,
          clinicNumber: item.clinicNumber,
          timestamp: item.timestamp,
          action: item.action,
        }));
        const sliced = mapped.slice(0, 40);
        setCalls(sliced);
        prevCallsRef.current = sliced;
      });
    if (connection.state === HubConnectionState.Disconnected)
      connection.start().catch(console.error);
    const handler = (data: any[]) => {
      const newCalls = data.map((item) => ({
        URN: item.queueNumber,
        clinicNumber: item.clinicNumber,
        timestamp: item.timestamp,
        action: item.action,
      }));
      const unique = Array.from(
        new Map(newCalls.map((c) => [c.URN, c])).values()
      ).slice(0, 40);
      const prev = prevCallsRef.current;
      const added = unique.filter((c) => !prev.some((p) => p.URN === c.URN));
      const updated = unique.filter((c) =>
        prev.find((p) => p.URN === c.URN && p.action !== c.action)
      );
      const changes = [...added, ...updated];
      if (changes.length) {
        queueRef.current.push(...changes);
        processQueue();
      }
      prevCallsRef.current = unique;
      setCalls(unique);
    };
    connection.on("ReceiveCallData", handler);
    return () => {
      connection.off("ReceiveCallData", handler);
      if (connection.state === HubConnectionState.Connected) connection.stop();
    };
  }, []);

  function playChime() {
    const ctx = new (window.AudioContext ||
      (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  }

  const processQueue = () => {
    if (isProcessingRef.current || queueRef.current.length === 0) return;
    isProcessingRef.current = true;
    const next = queueRef.current.shift()!;
    setTopCall(next);
    playChime();
    setAnimateTop(true);
    setTimeout(() => {
      setAnimateTop(false);
      setTopCall(null);
      isProcessingRef.current = false;
      processQueue();
    }, 5000);
  };

  const historyCards = calls.filter((c) => c.URN !== topCall?.URN);
  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 p-6 flex flex-col">
      <header className="flex items-center justify-between mb-6">
        <img
          src="https://ruh-tcreport.sfh.med.sa:1114/static/media/security_forces_hospital_riyadh_logo.edacafd268d54f0f6a31.png"
          alt="Logo"
          className="h-16"
        />
        <h1 className="text-2xl font-semibold">
          يرجى الانتظار حتى يتم مناداة رقم ملفك الطبي
        </h1>
      </header>
      <main className="flex-1 grid gap-6 grid-cols-1 lg:grid-cols-3">
        <section className="lg:col-span-1 flex items-center justify-center">
          <div
            className={`w-full max-w-md bg-white rounded-2xl shadow p-6 transform transition ${
              animateTop ? "scale-105 shadow-lg" : ""
            }`}
          >
            <div className="text-xl font-semibold mb-4 text-center">
              Current Call
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium">رقم الملف الطبي</span>
              <span className="text-lg font-bold">{topCall?.URN || "--"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-medium">رقم العيادة</span>
              <span className="text-lg font-bold">
                {topCall?.clinicNumber || "--"}
              </span>
            </div>
          </div>
        </section>
        <section className="lg:col-span-2">
          <div
            className="grid gap-4 auto-rows-fr"
            style={{
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            }}
          >
            {historyCards.map((c, i) => (
              <div
                key={i}
                className="bg-white rounded-xl shadow p-4 flex flex-col items-center justify-center"
              >
                <span className="text-sm">{c.URN}</span>
                <span className="mt-2 text-xs text-gray-500">
                  Room {c.clinicNumber}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default RedesignedTicketDisplay;
