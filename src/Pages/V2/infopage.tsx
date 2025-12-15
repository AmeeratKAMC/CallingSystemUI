import React, { useEffect, useState, useRef } from "react";
import Card from "../../utils/Card";
import { connection } from "../../utils/signalr";
import { HubConnectionState } from "@microsoft/signalr";
import LiveClock from "../../utils/Clock";

type PatientCall = {
  URN: string;
  clinicNumber: string;
  timestamp: number;
  action: string;
};

const TicketDisplay = () => {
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
        const final = mapped.slice(0, 36);
        setCalls(final);
        prevCallsRef.current = final;
      });

    if (connection.state === HubConnectionState.Disconnected) {
      connection.start().catch(console.error);
    }

    const handler = (data: any[]) => {
      const newCalls: PatientCall[] = data.map((item) => ({
        URN: item.queueNumber,
        clinicNumber: item.clinicNumber,
        timestamp: item.timestamp,
        action: item.action,
      }));

      const unique = newCalls.filter(
        (value, index, self) =>
          index === self.findIndex((v) => v.URN === value.URN)
      );
      const final = unique.slice(0, 40);

      const currentPrevCalls = prevCallsRef.current;

      const newEntries = final.filter(
        (newCall) =>
          !currentPrevCalls.some((prevCall) => prevCall.URN === newCall.URN)
      );

      const updatedEntries = final.filter((newCall) => {
        const prevCall = currentPrevCalls.find((p) => p.URN === newCall.URN);
        return prevCall && prevCall.action !== newCall.action;
      });

      const changedEntries = [...newEntries, ...updatedEntries];

      if (changedEntries.length > 0) {
        queueRef.current.push(...changedEntries);
        processQueue();
      }

      prevCallsRef.current = final;
      setCalls(final);
    };

    connection.on("ReceiveCallData", handler);

    return () => {
      connection.off("ReceiveCallData", handler);
      if (connection.state === HubConnectionState.Connected) {
        connection.stop();
      }
    };
  }, []);

  const gridCards = topCall
    ? calls.filter((c) => c.URN !== topCall?.URN).slice(0, 72)
    : calls.slice(0, 72);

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
    const nextCall = queueRef.current.shift();
    setTopCall(nextCall || null);
    playChime();
    setAnimateTop(true);

    setTimeout(() => {
      setAnimateTop(false);
      setTopCall(null);
      isProcessingRef.current = false;
      processQueue();
    }, 10000);
  };

  return (
    <div className="relative bg-white min-h-screen p-4 flex justify-items-start flex-col items-center gap-5 text-black overflow-y-auto">
      <div className="flex items-center mb-4 gap-1 w-full  justify-between">
        <div className="w-[7%]">
          <LiveClock />
        </div>

        <div
          className={`border-4 border-[#c2a16b]  rounded-2xl p-4 w-[48%] h-fit flex flex-col items-center gap-2 transition-transform duration-300 ease-in-out ${
            animateTop ? "animate-pulse scale-105" : ""
          }`}
        >
          <div className="flex flex-row justify-evenly items-center gap-4 w-full">
            <div className="text-xl font-bold text-slate-700 text-center">
              <span className="text-base text-black font-xl">رقم النداء </span>
              <br />
              Calling No.
            </div>
            <div className="w-2/5">
              <Card
                Urn={topCall?.URN}
                Clinic={topCall?.clinicNumber}
                bgColor={
                  !topCall
                    ? "bg-teal-700"
                    : topCall.action === "Vitals"
                    ? "bg-teal-700"
                    : "bg-teal-700"
                }
              />
            </div>
            <div className="text-xl font-bold text-white rounded p-1 bg-teal-700 text-center">
              <span className="text-base  font-xl">غرفة رقم</span>
              <br />
              Room Number
            </div>
          </div>
        </div>
        <img src="/logo.png" alt="Hospital Logo" className="  h-auto" />
      </div>

      <div
        className="grid gap-2 w-full
        grid-cols-2 
        sm:grid-cols-3 
        md:grid-cols-4 
        lg:grid-cols-6 
        xl:grid-cols-6 
        2xl:grid-cols-8"
      >
        {Array.from({ length: 64 }).map((_, idx) => {
          const call = gridCards[idx];
          return (
            <Card
              key={idx}
              Urn={call?.URN || null}
              Clinic={call?.clinicNumber || null}
              bgColor={
                !call
                  ? "bg-gray-400"
                  : call.action === "Vitals"
                  ? "bg-teal-700"
                  : "bg-teal-700"
              }
            />
          );
        })}
      </div>
      <div className="flex justify-evenly w-full">
        <div className="text-2xl text-slate-700 font-semibold mt-0 mb-1">
          Please wait until your calling number is called{" "}
        </div>
        <div className="text-2xl text-slate-700 font-semibold mt-0 mb-1">
          يرجي الانتظار حتى يتم منادة رقم النداء الخاص بك{" "}
        </div>
      </div>
    </div>
  );
};

export default TicketDisplay;
