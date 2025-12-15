import { useState, useEffect } from "react";
import AdminTicketDisPlay from "./TicketDisplay";

interface Department {
  department: string;
  code: string;
}

interface ApiResponse {
  data: Department[];
}

const UserAccessDashboard = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [username, setUsername] = useState("");

  useEffect(() => {
    // Get username from query string
    const params = new URLSearchParams(window.location.search);
    const usernameParam = params.get("Username") || params.get("username");

    if (usernameParam) {
      setUsername(usernameParam);
      fetchUserAccess(usernameParam);
    } else {
      setError("Username not found in query string");
      setLoading(false);
    }
  }, []);

  const fetchUserAccess = async (username: string) => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://ruh-tcreport.sfh.med.sa:9090/api/UserAccess/GetUserAccess?Username=${username}`,
        {
          headers: {
            accept: "*/*",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch user access data");
      }

      const result: ApiResponse = await response.json();
      setDepartments(result.data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleDepartmentClick = (code: string) => {
    setSelectedCode(code);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-600 text-lg">Error: {error}</div>
      </div>
    );
  }

  // Check if user has no departments (unauthorized)
  if (departments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="text-center">
          <svg
            className="mx-auto h-16 w-16 text-red-500 mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Unauthorized Access
          </h1>
          <p className="text-gray-600 text-lg">
            User <span className="font-semibold">{username}</span> does not have
            access to any departments.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">User - {username}</h1>

      {/* Department Cards - Always Visible */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {departments.map((dept) => (
          <div
            key={dept.code}
            onClick={() => handleDepartmentClick(dept.code)}
            className={`bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-xl transition-all duration-300 border-2 ${
              selectedCode === dept.code
                ? "border-blue-500 bg-blue-50"
                : "border-transparent hover:border-blue-300"
            }`}
          >
            <h2 className="text-xl font-semibold mb-2 text-gray-800">
              {dept.department}
            </h2>
            <p className="text-gray-600">
              Code: <span className="font-mono font-medium">{dept.code}</span>
            </p>
          </div>
        ))}
      </div>

      {/* AdminTicketDisPlay - Shows when a department is selected */}
      {selectedCode && (
        <div className="mt-6">
          <AdminTicketDisPlay key={selectedCode} Department={selectedCode} />
        </div>
      )}
      {["amin", "ameer", "mnaleem", "fatalotaibi"].includes(
        username.toLowerCase()
      ) && (
        <div className="mb-6">
          <a
            href="https://ruh-tcreport.sfh.med.sa/callingsystemuseraccess"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Stat Access Page
          </a>
        </div>
      )}
    </div>
  );
};

export default UserAccessDashboard;
