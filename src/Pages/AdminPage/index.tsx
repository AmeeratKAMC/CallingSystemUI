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
  Mrn: string;
  Provider_Code: string;
};

type Props = {
  Department: string;
};

const AdminTicketDisPlay: React.FC<Props> = ({ Department }) => {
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

  const [locationName, setLocationName] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const alertedOnce = useRef(false);

  //   useEffect(() => {
  //     // Create the audio object once
  //     //dingAudioRef.current = new Audio("/v2/sounds/ding.mp3");

  //     // const handleFirstClick = () => {
  //     //   if (dingAudioRef.current) {
  //     //     dingAudioRef.current.currentTime = 0;
  //     //     dingAudioRef.current.play().catch((err) => {
  //     //       console.error("Audio play failed:", err);
  //     //     });
  //     //   }

  //     //   // Remove the listener after first click
  //     //   window.removeEventListener("click", handleFirstClick);
  //     // };

  //  //   window.addEventListener("click", handleFirstClick);

  //     return () => {
  //       window.removeEventListener("click", handleFirstClick);
  //     };
  //   }, []);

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
        Mrn: item.mrn,
        Provider_Code: item.provider_Code,
      }));

      const filtered = mapped.filter(
        (call) =>
          call.department_Center_Code === Department ||
          call.area_Code === Department ||
          call.Provider_Code === Department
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

  const maxRowsPerTable = 17;
  const numTables = 2;

  // Filter calls based on search query
  const filteredCalls = searchQuery.trim()
    ? calls.filter((call) => {
        const query = searchQuery.toLowerCase();
        return (
          (call.URN?.toLowerCase() || "").includes(query) ||
          (call.Mrn?.toLowerCase() || "").includes(query) ||
          (call.PatientName?.toLowerCase() || "").includes(query) ||
          (call.Provider_Code?.toLowerCase() || "").includes(query) ||
          (call.clinicNumber?.toLowerCase() || "").includes(query)
        );
      })
    : calls;

  const tables = Array.from({ length: numTables }, (_, i) => {
    const start = i * maxRowsPerTable;
    const end = start + maxRowsPerTable;
    return filteredCalls.slice(start, end);
  });

  const renderTable = (
    data: PatientCall[],
    title: string,
    startIndex: number,
    key: string
  ) => (
    <div key={key} className="bg-white rounded-lg shadow p-3">
      <div>
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="bg-gradient-to-r from-teal-500 to-teal-600 text-white">
              <th className="px-4 py-3 text-center text-lg font-semibold">
                Time
              </th>
              <th className="px-4 py-3 text-center text-lg font-semibold">
                Room
              </th>
              <th className="px-4 py-3 text-center text-lg font-semibold">
                Calling No
              </th>
              <th className="px-4 py-3 text-center text-lg font-semibold">
                URN
              </th>
              <th className="px-4 py-3 text-center text-lg font-semibold">
                Provider
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((call, idx) => (
              <tr
                key={idx}
                className={`border-b border-gray-200 hover:bg-gray-50 ${
                  call.URN === highlightedUrn
                    ? "animate-pulse bg-yellow-100"
                    : ""
                }`}
              >
                <td className="px-2 py-2 text-center text-base">
                  {new Date(call.timestamp).toLocaleTimeString("en-GB", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </td>
                <td className="px-2 py-2 text-center text-base font-medium">
                  {call.clinicNumber}
                </td>
                <td className="px-2 py-2 text-center text-base font-medium">
                  {call.URN}
                </td>
                <td className="px-2 py-2 text-center text-base">{call.Mrn}</td>
                <td className="px-2 py-2 text-center text-base">
                  {call.Provider_Code}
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
    <div className="min-h-screen bg-gray-50">
      <Header arabicTitle="" englishTitle={locationName ?? ""} />

      {/* Search and Upload Section */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 px-6 py-4 bg-white border-b border-gray-200">
        {/* Search Bar */}
        <div className="relative flex-1 w-full sm:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search by URN, MRN, Name, Provider, or Room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          )}
        </div>

        {/* Search Results Info */}
        {searchQuery && (
          <div className="text-sm text-gray-600 whitespace-nowrap">
            Found:{" "}
            <span className="font-semibold text-teal-600">
              {filteredCalls.length}
            </span>{" "}
            result{filteredCalls.length !== 1 ? "s" : ""}
          </div>
        )}

        {/* Upload Button */}
        {/* <a
          href="https://ruh-tcreport.sfh.med.sa:9092/Docupload/"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-4 py-2 rounded-lg shadow hover:shadow-md transform hover:scale-105 transition-all duration-200 flex items-center gap-2 text-sm whitespace-nowrap"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
          <span>Upload</span>
        </a> */}
      </div>

      {/* Tables Grid */}
      {filteredCalls.length > 0 ? (
        <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 p-4 w-full">
          {tables
            .slice()
            .reverse()
            .map((data, i) =>
              renderTable(
                data,
                `Table ${numTables - i}`,
                i * maxRowsPerTable,
                `table-${numTables - i}`
              )
            )}
        </div>
      ) : (
        <div className="flex items-center justify-center p-12">
          <div className="text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-16 w-16 text-gray-400 mx-auto mb-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No patients found
            </h3>
            <p className="text-gray-500">
              {searchQuery
                ? `No results for "${searchQuery}"`
                : "No patient calls available"}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="mt-4 text-teal-600 hover:text-teal-700 font-medium"
              >
                Clear search
              </button>
            )}
          </div>
        </div>
      )}

      {showPopup && popupCall && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md mx-4">
            <h2 className="text-2xl font-bold text-center mb-4 text-gray-800">
              Now Calling
            </h2>
            <div className="bg-gradient-to-r from-teal-500 to-teal-600 text-white text-5xl font-bold text-center py-6 rounded-lg mb-4">
              {popupCall.URN}
            </div>
            <div className="text-center">
              <p className="text-lg text-gray-600 mb-2">Please go to</p>
              <p className="text-4xl font-bold text-teal-600">
                Room {popupCall.clinicNumber}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTicketDisPlay;
