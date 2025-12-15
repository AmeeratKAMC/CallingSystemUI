// ActivePatientsView.tsx
import React, { useState, useEffect } from "react";
import {
  Users,
  LogOut,
  Clock,
  User,
  MapPin,
  RefreshCcw,
  AlertCircle,
  Phone,
} from "lucide-react";

interface Patient {
  SlotBookingId: string;
  ClinicCode: string;
  AppointmentDate: string;
  AppointmentTime: string;
  Mrn: string;
  EncounterNumber: string;
  DepartmentCode: string;
  DepartmentDesc: string;
  ProviderCode: string;
  ProviderDesc: string;
  QueueNumber: string;
  Terminal: string;
  Action: string;
  UpdateDate: string;
  UpdateTime: string;
  LastUpdatedDateTime: string;
}

interface ClientInfo {
  ip: string;
  userAgent: string;
  timestamp: string;
}

interface Department {
  DepartmentId: number;
  DepartmentCode: string;
  DepartmentDescEN: string;
  DepartmentDescAR: string;
  DepartmentName: string;
}

const ActivePatientsView: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [department, setDepartment] = useState<Department | null>(null);
  const [departmentCode, setDepartmentCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [callingPatient, setCallingPatient] = useState<string | null>(null);
  const [departingPatient, setDepartingPatient] = useState<string | null>(null);
  const [clientInfo, setClientInfo] = useState<ClientInfo | null>(null);

  // Get department code from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const deptCode = params.get("department");
    if (deptCode) {
      setDepartmentCode(deptCode);
      fetchDepartment(deptCode);
      fetchActivePatients(deptCode);
    }
  }, []);

  useEffect(() => {
    const fetchClientInfo = async () => {
      try {
        const response = await fetch(
          "http://localhost:5207/api/ManualArrive/get-client-info"
        );
        const data = await response.json();
        setClientInfo(data);
        console.log("Client Info:", data);
      } catch (error) {
        console.error("Error fetching client info:", error);
        // Fallback
        setClientInfo({
          ip: "Unknown",
          userAgent: navigator.userAgent,
          timestamp: new Date().toISOString(),
        });
      }
    };

    fetchClientInfo();
  }, []);
  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!autoRefresh || !departmentCode) return;

    const interval = setInterval(() => {
      fetchActivePatients(departmentCode);
    }, 30000);

    return () => clearInterval(interval);
  }, [autoRefresh, departmentCode]);

  const fetchDepartment = async (code: string) => {
    try {
      const response = await fetch(
        `http://localhost:5207/api/ManualArrive/department?code=${code}`
      );
      if (response.ok) {
        const data = await response.json();
        setDepartment(data);
      }
    } catch (error) {
      console.error("Error fetching department:", error);
    }
  };

  const fetchActivePatients = async (code: string) => {
    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:5207/api/ManualArrive/active-patients?department=${code}`
      );
      const data = await response.json();
      setPatients(data);
    } catch (error) {
      console.error("Error fetching patients:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCallPatient = async (slotBookingId: string, mrn: string) => {
    setCallingPatient(slotBookingId);
    try {
      const response = await fetch(
        "http://localhost:5207/api/ManualArrive/call-patient",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            slotBookingId,
            terminal: "WEB",
            clerkId: "WEB_USER",
            computerIp: "WEB_APP",
          }),
        }
      );

      if (response.ok) {
        // Update patient status locally
        setPatients(
          patients.map((p) =>
            p.SlotBookingId === slotBookingId
              ? { ...p, Action: "seenbynurse" }
              : p
          )
        );
        // Show success feedback
        alert(`Patient ${mrn} has been called`);
      } else {
        const error = await response.json();
        alert(`Failed to call patient: ${error.error}`);
      }
    } catch (error) {
      console.error("Error calling patient:", error);
      alert("Failed to call patient");
    } finally {
      setCallingPatient(null);
    }
  };

  const handleMarkDeparted = async (slotBookingId: string, mrn: string) => {
    const confirmed = window.confirm(`Mark patient ${mrn} as departed?`);
    if (!confirmed) return;

    setDepartingPatient(slotBookingId);
    try {
      const response = await fetch(
        "http://localhost:5207/api/ManualArrive/mark-departed",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ slotBookingId }),
        }
      );

      if (response.ok) {
        // Remove patient from list
        setPatients(patients.filter((p) => p.SlotBookingId !== slotBookingId));
        alert("Patient marked as departed");
      } else {
        const error = await response.json();
        alert(`Failed: ${error.error}`);
      }
    } catch (error) {
      console.error("Error marking departed:", error);
      alert("Failed to mark patient as departed");
    } finally {
      setDepartingPatient(null);
    }
  };

  const handleRefresh = () => {
    if (departmentCode) {
      fetchActivePatients(departmentCode);
    }
  };

  // Separate patients by status
  const arrivedPatients = patients.filter(
    (p) => p.Action?.toLowerCase() === "arrived"
  );
  const calledPatients = patients.filter(
    (p) => p.Action?.toLowerCase() === "seenbynurse"
  );
  const otherPatients = patients.filter(
    (p) =>
      p.Action?.toLowerCase() !== "arrived" &&
      p.Action?.toLowerCase() !== "seenbynurse"
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg p-6 mb-6 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Users size={32} />
                <h1 className="text-3xl font-bold">Active Patients</h1>
              </div>
              {department && (
                <div>
                  <h2 className="text-xl font-semibold">
                    {department.DepartmentDescEN}
                  </h2>
                  <p className="text-blue-100 text-sm">
                    {department.DepartmentDescAR} • Code:{" "}
                    {department.DepartmentCode}
                  </p>
                </div>
              )}
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{patients.length}</div>
              <div className="text-blue-100 text-sm">Active Patients</div>
              <div className="mt-2 text-sm">
                <span className="text-blue-200">
                  Arrived: {arrivedPatients.length}
                </span>
                <span className="mx-2">•</span>
                <span className="text-blue-200">
                  Called: {calledPatients.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="autoRefresh"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <label htmlFor="autoRefresh" className="text-sm text-gray-700">
              Auto-refresh every 30 seconds
            </label>
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:bg-gray-400"
          >
            <RefreshCcw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Patients List */}
        {loading && patients.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <RefreshCcw
              className="mx-auto text-gray-400 mb-4 animate-spin"
              size={48}
            />
            <p className="text-gray-500">Loading patients...</p>
          </div>
        ) : patients.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <AlertCircle className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">
              No active patients in this department
            </p>
          </div>
        ) : (
          <>
            {/* Arrived Patients Section */}
            {arrivedPatients.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                  Arrived ({arrivedPatients.length})
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  {arrivedPatients.map((patient) => (
                    <PatientCard
                      key={patient.SlotBookingId}
                      patient={patient}
                      onCallPatient={handleCallPatient}
                      onMarkDeparted={handleMarkDeparted}
                      isCallLoading={callingPatient === patient.SlotBookingId}
                      isDepartLoading={
                        departingPatient === patient.SlotBookingId
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Called Patients Section */}
            {calledPatients.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                  Called ({calledPatients.length})
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  {calledPatients.map((patient) => (
                    <PatientCard
                      key={patient.SlotBookingId}
                      patient={patient}
                      onCallPatient={handleCallPatient}
                      onMarkDeparted={handleMarkDeparted}
                      isCallLoading={callingPatient === patient.SlotBookingId}
                      isDepartLoading={
                        departingPatient === patient.SlotBookingId
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Other Patients Section */}
            {otherPatients.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 bg-gray-400 rounded-full"></span>
                  Other ({otherPatients.length})
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  {otherPatients.map((patient) => (
                    <PatientCard
                      key={patient.SlotBookingId}
                      patient={patient}
                      onCallPatient={handleCallPatient}
                      onMarkDeparted={handleMarkDeparted}
                      isCallLoading={callingPatient === patient.SlotBookingId}
                      isDepartLoading={
                        departingPatient === patient.SlotBookingId
                      }
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// Patient Card Component
interface PatientCardProps {
  patient: Patient;
  onCallPatient: (slotBookingId: string, mrn: string) => void;
  onMarkDeparted: (slotBookingId: string, mrn: string) => void;
  isCallLoading: boolean;
  isDepartLoading: boolean;
}

const PatientCard: React.FC<PatientCardProps> = ({
  patient,
  onCallPatient,
  onMarkDeparted,
  isCallLoading,
  isDepartLoading,
}) => {
  const getStatusColor = (action: string) => {
    switch (action?.toLowerCase()) {
      case "arrived":
        return "bg-green-100 text-green-800 border-green-200";
      case "called":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "waiting":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const isCalled = patient.Action?.toLowerCase() === "seenbynurse";

  return (
    <div
      className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6 border-l-4 ${getStatusColor(
        patient.Action
      )}`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-xl font-semibold text-gray-900">
              MRN: {patient.Mrn}
            </h3>
            {patient.Action && (
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                  patient.Action
                )}`}
              >
                {patient.Action}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500">
            Encounter: {patient.EncounterNumber}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onCallPatient(patient.SlotBookingId, patient.Mrn)}
            disabled={isCalled || isCallLoading}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors font-medium ${
              isCalled
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            } disabled:opacity-50`}
          >
            <Phone size={18} />
            {isCallLoading
              ? "Calling..."
              : isCalled
              ? "Already Called"
              : "Call"}
          </button>
          <button
            onClick={() => onMarkDeparted(patient.SlotBookingId, patient.Mrn)}
            disabled={isDepartLoading}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium disabled:opacity-50"
          >
            <LogOut size={18} />
            {isDepartLoading ? "Processing..." : "Depart"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <InfoBox
          icon={<Clock size={16} />}
          label="Appointment Time"
          value={patient.AppointmentTime}
        />
        <InfoBox
          icon={<MapPin size={16} />}
          label="Clinic"
          value={patient.ClinicCode}
        />
        <InfoBox
          icon={<User size={16} />}
          label="Queue Number"
          value={patient.QueueNumber || "N/A"}
        />
        <InfoBox label="Terminal" value={patient.Terminal || "N/A"} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
        <div>
          <p className="text-xs text-gray-500 mb-1">Provider</p>
          <p className="text-sm font-medium text-gray-900">
            {patient.ProviderDesc}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Last Updated</p>
          <p className="text-sm font-medium text-gray-900">
            {patient.UpdateDate} {patient.UpdateTime}
          </p>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100">
        <p className="text-xs text-gray-400">
          Booking ID: {patient.SlotBookingId}
        </p>
      </div>
    </div>
  );
};

// Info Box Component
interface InfoBoxProps {
  icon?: React.ReactNode;
  label: string;
  value: string;
}

const InfoBox: React.FC<InfoBoxProps> = ({ icon, label, value }) => (
  <div className="bg-gray-50 rounded-lg p-3">
    <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
      {icon}
      <span>{label}</span>
    </div>
    <p className="text-sm font-semibold text-gray-900">{value}</p>
  </div>
);

export default ActivePatientsView;
