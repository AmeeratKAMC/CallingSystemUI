import React, { useEffect, useState, useRef, use } from "react";
import { connection } from "../../utils/signalr";
import { HubConnectionState } from "@microsoft/signalr";
import Header from "../../utils/Headerv2";
import { useLocation } from "react-router-dom";

type PatientCall = {
  URN: string;
  clinicNumber: string;
  timestamp: number;
  action: string;
  PatientName: string;
  department_Code: string;
  department_Center_Code: string;
  area_Code: string;
};

const TicketDisplay: React.FC = () => {
  const [calls, setCalls] = useState<PatientCall[]>([]);
  const [popupCall, setPopupCall] = useState<PatientCall | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  const prevLatestRef = useRef<string | null>(null);
  const queueRef = useRef<PatientCall[]>([]);
  const processingRef = useRef(false);
  const [highlightedUrn, setHighlightedUrn] = useState<string | null>(null);
  const prevMapRef = useRef<Map<string, string>>(new Map());
  const firstLoadDone = useRef(false);
  const locationHook = useLocation();
  const dingAudioRef = useRef<HTMLAudioElement | null>(null);

  const queryParams = new URLSearchParams(locationHook.search);
  const Department = queryParams.get("Department") ?? "";

  const [locationName, setLocationName] = useState<string | null>(null);
  const [locationNameAR, setLocationNameAr] = useState<string | null>(null);

  const alertedOnce = useRef(false);

  useEffect(() => {
    // Create the audio object once
    dingAudioRef.current = new Audio("/v2/sounds/ding.mp3");

    const handleFirstClick = () => {
      if (dingAudioRef.current) {
        dingAudioRef.current.currentTime = 0;
        dingAudioRef.current.play().catch((err) => {
          console.error("Audio play failed:", err);
        });
      }

      // Remove the listener after first click
      window.removeEventListener("click", handleFirstClick);
    };

    window.addEventListener("click", handleFirstClick);

    return () => {
      window.removeEventListener("click", handleFirstClick);
    };
  }, []);

  // useEffect(() => {
  //   if (!alertedOnce.current) {
  //     alert("Please ensure your device volume is ON to hear the call sound.");
  //     alertedOnce.current = true;
  //   }
  // }, [Department]);

  useEffect(() => {
    if (Department.length === 0) return;

    fetch(
      `https://ruh-tcreport.sfh.med.sa:9090/api/Calls/GetLocationName?Code=${Department}`
      //  `http://localhost:5207/api/Calls/GetLocationName?Code=${Department}`
    )
      .then((res) => res.json())

      .then((data) => {
        setLocationName(data.location ?? "");
        setLocationNameAr(data.locationAr ?? "");
      })
      .catch(() => setLocationName("Location not found"));
  }, [Department]);

  const dequeue = () => {
    if (processingRef.current || queueRef.current.length === 0) return;
    processingRef.current = true;
    const next = queueRef.current.shift()!;
    setPopupCall(next);
    setShowPopup(true);
    playChime();

    fetch(
      `https://ruh-tcreport.sfh.med.sa:9090/api/Calls/SendSMSMessage?ToeknNUmber=${next.URN}&RoomNumber=${next.clinicNumber}`
    )
      .then((res) => res.text())
      .then(console.log)
      .catch(console.error);

    setTimeout(() => {
      setShowPopup(false);
      setPopupCall(null);
      setHighlightedUrn(next.URN);
      setTimeout(() => {
        setHighlightedUrn(null);
      }, 5000);
      processingRef.current = false;
      dequeue();
    }, 7500);
  };

  useEffect(() => {
    console.warn(Department);
    const processData = (data: any[]) => {
      console.log("Received data:", data);
      const mapped: PatientCall[] = data.map((item) => ({
        URN: item.queueNumber,
        clinicNumber: item.clinicNumber,
        timestamp: item.updateDateTime,
        action: item.action,
        department_Code: item.department_Code,
        PatientName: item.patientName,
        area_Code: item.area_Code,
        department_Center_Code: item.department_Center_Code,
      }));

      const filtered = mapped.filter(
        (call) =>
          call.department_Center_Code === Department ||
          call.area_Code === Department
      );

      const unique = Array.from(
        new Map(filtered.map((c) => [c.URN, c])).values()
      );
      const sorted = unique
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 40);

      setCalls(sorted);

      const prevMap = prevMapRef.current;
      const nextMap = new Map<string, string>();
      const toEnqueue: PatientCall[] = [];

      for (const call of sorted) {
        nextMap.set(call.URN, call.action);
        if (!prevMap.has(call.URN)) {
          if (firstLoadDone.current) toEnqueue.push(call);
        } else if (prevMap.get(call.URN) !== call.action) {
          toEnqueue.push(call);
        }
      }

      prevMapRef.current = nextMap;
      firstLoadDone.current = true;

      if (toEnqueue.length > 0) {
        queueRef.current.push(...toEnqueue);
        dequeue();
      }
    };

    fetch("https://ruh-tcreport.sfh.med.sa:9090/api/calls")
      //fetch("http://localhost:5207/api/calls")
      .then((res) => res.json())
      .then(processData);

    if (connection.state === HubConnectionState.Disconnected) {
      connection.start().catch(console.error);
    }
    const handler = (data: any[]) => processData(data);
    connection.on("ReceiveCallData", handler);
    return () => {
      connection.off("ReceiveCallData", handler);
      if (connection.state === HubConnectionState.Connected) {
        connection.stop();
      }
    };
  }, []);

  function playChime() {
    const audio = new Audio("/v2/sounds/ding.mp3");
    audio.play().catch((error) => {
      console.error("Audio play failed:", error);
    });
  }

  const maxRowsPerTable = 10;
  const numTables = 2;

  const tables = Array.from({ length: numTables }, (_, i) => {
    const start = i * maxRowsPerTable;
    const end = start + maxRowsPerTable;
    return calls.slice(start, end);
  });

  const renderTable = (
    data: PatientCall[],
    title: string,
    startIndex: number,
    key: string
  ) => (
    <div key={key} className="bg-white rounded-xl shadow-lg p-3 ">
      <div>
        <table className="min-w-full border-collapse ">
          <thead>
            <tr className="bg-gradient-to-r text-lg from-teal-500 to-teal-600 text-white ">
              <th className="px-4 py-2 text-center text-2xl">
                وقت النداء
                <br />
                Calling Time
              </th>
              <th className="px-4 py-2 text-center text-2xl">
                غرفة رقم
                <br />
                Room no
              </th>
              <th className="px-4 py-2 text-center text-2xl">
                رقم النداء <br /> Calling no
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((call, idx) => (
              <tr
                key={idx}
                className={`border-b border-gray-200 ${
                  call.URN === highlightedUrn
                    ? "animate-pulse bg-yellow-100"
                    : ""
                }`}
              >
                {/* <td className="px-1 py-1 text-center">{call.PatientName}</td> */}
                <td className="px-1 py-1 text-center text-5xl font-bold">
                  {new Date(call.timestamp).toLocaleTimeString("en-GB", {
                    hour: "2-digit",
                    minute: "2-digit",
                    //second: "2-digit",
                  })}
                </td>
                <td className="px-1 py-1 text-center text-6xl font-bold">
                  {call.clinicNumber}
                </td>

                <td className="px-1 py-1 text-center text-6xl font-bold">
                  {call.URN}
                </td>
              </tr>
            ))}
            {data.length === 0 && <tr></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (locationName == "Location not found") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-xl font-bold text-red-600">
          Department not found
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-1">
      <Header
        arabicTitle={locationNameAR ?? ""}
        englishTitle={locationName ?? ""}
      />
      <div className="flex w-11/12 mx-auto items-center justify-between gap-10">
        <div className="text-2xl font-bold text-gray-800 text-center">
          Please wait until your calling number is called
        </div>
        <div className="text-2xl font-bold text-gray-800 text-center">
          يرجي الانتظار حتى يتم منادة رقم النداء الخاص بك{" "}
        </div>
      </div>

      <div className={`grid gap-8 grid-cols-1 lg:grid-cols-2 p-2`}>
        {tables
          .slice()
          .reverse()
          .map((data, i) =>
            renderTable(
              data,
              `جدول المناداة ${numTables - i}`,
              i * maxRowsPerTable,
              `table-${numTables - i}`
            )
          )}
      </div>

      {showPopup && popupCall && (
        <div
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            backgroundColor: "white",
            padding: "20px",
            borderRadius: "10px",
            boxShadow: "0 0 10px rgba(0,0,0,0.5)",
            zIndex: 9999,
            width: "100%",
            maxWidth: "650px",
            textAlign: "center",
          }}
        >
          <h2
            style={{
              fontSize: "24px",
              fontWeight: "bold",
              marginBottom: "10px",
            }}
          >
            النداء الآن
          </h2>
          <div
            style={{
              fontSize: "48px",
              fontWeight: "bold",
              marginBottom: "10px",
            }}
            className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-4 py-2 rounded-lg"
          >
            {popupCall.URN}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "22px",
              marginTop: "15px",
              marginBottom: "10px",
              width: "100%",
              transform: "scale(1)",
              transformOrigin: "center",
            }}
          >
            <div style={{ flex: 1, textAlign: "left" }}>
              Please go to room no
            </div>

            <div
              className=""
              style={{ fontSize: "32px", fontWeight: "bold", minWidth: "80px" }}
            >
              {popupCall.clinicNumber}
            </div>

            <div style={{ flex: 1, textAlign: "right" }}>
              الرجاء الذهاب الى غرفة رقم
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketDisplay;
