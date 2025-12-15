import React, { useEffect, useState } from "react";

export default function LiveClock() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    let offset = 0;

    const fetchServerTime = async () => {
      try {
        const res = await fetch(
          "https://ruh-tcreport.sfh.med.sa:9090/api/calls/time"
        );

        const json = await res.json();
        const serverTime = new Date(json.serverTime);
        const localTime = new Date();
        offset = serverTime.getTime() - localTime.getTime();
        setTime(new Date(localTime.getTime() + offset));
      } catch (err) {
        console.error("Failed to fetch server time", err);
      }
    };

    fetchServerTime();

    const interval = setInterval(() => {
      const local = new Date();
      setTime(new Date(local.getTime() + offset));
    }, 1000);

    // Refresh server time every 5 minutes
    const syncInterval = setInterval(() => {
      fetchServerTime();
    }, 300000);

    return () => {
      clearInterval(interval);
      clearInterval(syncInterval);
    };
  }, []);

  if (!time) return <div>Loading...</div>;

  const hours = time.getHours();
  const minutes = time.getMinutes().toString().padStart(2, "0");
  const seconds = time.getSeconds().toString().padStart(2, "0");

  return (
    <div style={{ fontSize: "24px", fontFamily: "monospace" }}>
      {hours}:{minutes}:{seconds}
    </div>
  );
}
