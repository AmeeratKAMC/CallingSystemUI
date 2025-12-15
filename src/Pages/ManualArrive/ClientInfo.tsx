import { useState, useEffect } from "react";

interface ClientInfo {
  ip: string;
  userAgent: string;
  timestamp: string;
}

export const useClientInfo = () => {
  const [clientInfo, setClientInfo] = useState<ClientInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchClientInfo = async () => {
      try {
        const response = await fetch(
          "http://localhost:5207/api/ManualArrive/get-client-info"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch client info");
        }

        const data = await response.json();
        setClientInfo(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching client info:", err);
        setError("Failed to get client information");
        // Fallback to unknown
        setClientInfo({
          ip: "Unknown",
          userAgent: navigator.userAgent,
          timestamp: new Date().toISOString(),
        });
      } finally {
        setLoading(false);
      }
    };

    fetchClientInfo();
  }, []);

  return { clientInfo, loading, error };
};
