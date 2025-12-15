// PatientAppointmentSearch.tsx
import React, { useState, useEffect } from "react";
import { Search, Calendar, User, Clock, MapPin, RefreshCw } from "lucide-react";

interface Appointment {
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
}

interface Department {
  DepartmentId: number;
  DepartmentCode: string;
  DepartmentDescEN: string;
  DepartmentDescAR: string;
  DepartmentName: string;
}

const PatientAppointmentSearch: React.FC = () => {
  const [mrn, setMrn] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [department, setDepartment] = useState<Department | null>(null);
  const [departmentCode, setDepartmentCode] = useState("");

  // Get department code from URL query string
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const deptCode = params.get("department");
    if (deptCode) {
      setDepartmentCode(deptCode);
      fetchDepartment(deptCode);
    }
  }, []);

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

  const handleSearch = async () => {
    if (!mrn || !appointmentDate) {
      alert("Please enter both MRN and Appointment Date");
      return;
    }

    if (!departmentCode) {
      alert("Department code is missing from URL");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:5207/api/ManualArrive/search?mrn=${mrn}&date=${appointmentDate}&department=${departmentCode}`
      );
      const data = await response.json();
      setAppointments(data);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      alert("Failed to fetch appointments");
    } finally {
      setLoading(false);
    }
  };

  const handleRecall = async (appointment: Appointment) => {
    if (!department) {
      alert("Department information not loaded");
      return;
    }

    const confirmed = window.confirm(
      `Recall appointment for MRN ${appointment.Mrn}?`
    );
    if (!confirmed) return;

    try {
      const response = await fetch(
        "http://localhost:5207/api/ManualArrive/recall",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            slotBookingId: appointment.SlotBookingId,
            departmentCode: department.DepartmentCode,
            departmentDesc: department.DepartmentDescEN,
            terminal: appointment.Terminal || "WEB",
            clerkId: "WEB_USER",
            computerIp: "WEB_APP",
          }),
        }
      );

      if (response.ok) {
        const result = await response.json();
        alert(
          `Appointment recalled successfully! New ID: ${result.newSlotBookingId}`
        );
        // Refresh the search
        handleSearch();
      } else {
        const error = await response.json();
        alert(`Failed to recall: ${error.error}`);
      }
    } catch (error) {
      console.error("Error recalling appointment:", error);
      alert("Failed to recall appointment");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Department Header */}
        {department && (
          <div className="bg-blue-600 text-white rounded-lg p-4 mb-6">
            <h2 className="text-xl font-semibold">
              {department.DepartmentDescEN}
            </h2>
            <p className="text-blue-100 text-sm">
              {department.DepartmentDescAR} • Code: {department.DepartmentCode}
            </p>
          </div>
        )}

        <SearchBar
          mrn={mrn}
          appointmentDate={appointmentDate}
          onMrnChange={setMrn}
          onDateChange={setAppointmentDate}
          onSearch={handleSearch}
          loading={loading}
        />

        <AppointmentList appointments={appointments} onRecall={handleRecall} />
      </div>
    </div>
  );
};

// Reusable Search Bar Component
interface SearchBarProps {
  mrn: string;
  appointmentDate: string;
  onMrnChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onSearch: () => void;
  loading: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
  mrn,
  appointmentDate,
  onMrnChange,
  onDateChange,
  onSearch,
  loading,
}) => (
  <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
    <h1 className="text-2xl font-semibold text-gray-800 mb-6">
      Patient Appointment Search
    </h1>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          MRN
        </label>
        <div className="relative">
          <User
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            value={mrn}
            onChange={(e) => onMrnChange(e.target.value)}
            placeholder="Enter MRN"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Appointment Date
        </label>
        <div className="relative">
          <Calendar
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="date"
            value={appointmentDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="flex items-end">
        <button
          onClick={onSearch}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:bg-gray-400"
        >
          <Search size={18} />
          {loading ? "Searching..." : "Search"}
        </button>
      </div>
    </div>
  </div>
);

// Reusable Appointment List Component
interface AppointmentListProps {
  appointments: Appointment[];
  onRecall: (appointment: Appointment) => void;
}

const AppointmentList: React.FC<AppointmentListProps> = ({
  appointments,
  onRecall,
}) => {
  if (appointments.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <Calendar className="mx-auto text-gray-300 mb-4" size={48} />
        <p className="text-gray-500">
          No appointments found. Try searching with MRN and date.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">
        Found {appointments.length} appointment
        {appointments.length !== 1 ? "s" : ""}
      </h2>

      {appointments.map((apt) => (
        <AppointmentCard
          key={apt.SlotBookingId}
          appointment={apt}
          onRecall={onRecall}
        />
      ))}
    </div>
  );
};

// Reusable Appointment Card Component
interface AppointmentCardProps {
  appointment: Appointment;
  onRecall: (appointment: Appointment) => void;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({
  appointment,
  onRecall,
}) => (
  <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <InfoItem
        icon={<Clock size={16} />}
        label="Time"
        value={appointment.AppointmentTime}
      />
      <InfoItem
        icon={<MapPin size={16} />}
        label="Clinic"
        value={appointment.ClinicCode}
      />
      <InfoItem
        icon={<User size={16} />}
        label="Queue"
        value={appointment.QueueNumber || "N/A"}
      />
      <InfoItem label="Department" value={appointment.DepartmentDesc} />
      <InfoItem label="Provider" value={appointment.ProviderDesc} />
      <InfoItem label="Terminal" value={appointment.Terminal || "N/A"} />
    </div>

    <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
      <span className="text-xs text-gray-500">
        Booking ID: {appointment.SlotBookingId}
      </span>
      <div className="flex gap-2 items-center">
        {appointment.Action && (
          <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full">
            {appointment.Action}
          </span>
        )}
        <button
          onClick={() => onRecall(appointment)}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <RefreshCw size={16} />
          Recall
        </button>
      </div>
    </div>
  </div>
);

// Reusable Info Item Component
interface InfoItemProps {
  icon?: React.ReactNode;
  label: string;
  value: string;
}

const InfoItem: React.FC<InfoItemProps> = ({ icon, label, value }) => (
  <div>
    <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
      {icon}
      <span>{label}</span>
    </div>
    <p className="text-sm font-medium text-gray-900">{value}</p>
  </div>
);

export default PatientAppointmentSearch;
