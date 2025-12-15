import React, { useState, useEffect, useRef } from "react";

// TypeScript interfaces
interface AreaOption {
  id: number;
  code: string;
  nameEN: string;
  nameAR: string;
  displayName: string;
  label: string;
}

interface DepartmentOption {
  id: number;
  areaId: number;
  code: string;
  nameEN: string;
  nameAR: string;
  displayName: string;
  areaCode: string;
  areaName: string;
  label: string;
}

interface CareProviderOption {
  id: number;
  departmentId: number;
  code: string;
  nameEN: string;
  nameAR: string;
  departmentCode: string;
  departmentName: string;
  areaCode: string;
  areaName: string;
  label: string;
}

interface LocationDropdownsProps {
  onSelectionChange?: (selection: {
    areaCode: string | null;
    departmentCode: string | null;
    careProviderCode: string | null;
  }) => void;
}

interface SearchableDropdownProps<T> {
  options: T[];
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  placeholder: string;
  getLabel: (option: T) => string;
  getId: (option: T) => number;
}

function SearchableDropdown<T>({
  options,
  value,
  onChange,
  disabled = false,
  placeholder,
  getLabel,
  getId,
}: SearchableDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find((opt) => getId(opt) === value);
  const displayText = selectedOption ? getLabel(selectedOption) : placeholder;

  const filteredOptions = options.filter((option) =>
    getLabel(option).toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const handleSelect = (optionId: number) => {
    onChange(optionId);
    setIsOpen(false);
    setSearchQuery("");
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    setSearchQuery("");
  };

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full px-4 py-2 text-left border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 disabled:bg-gray-100 disabled:cursor-not-allowed flex items-center justify-between ${
          isOpen ? "ring-2 ring-teal-500 border-teal-500" : ""
        }`}
      >
        <span className={value ? "text-gray-900" : "text-gray-500"}>
          {displayText}
        </span>
        <div className="flex items-center gap-2">
          {value && !disabled && (
            <svg
              onClick={handleClear}
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 text-gray-400 hover:text-gray-600"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
          )}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-5 w-5 text-gray-400 transition-transform ${
              isOpen ? "transform rotate-180" : ""
            }`}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-hidden">
          <div className="p-2 border-b border-gray-200">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-gray-400"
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
                ref={searchInputRef}
                type="text"
                placeholder="Type to search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none text-sm"
              />
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const optionId = getId(option);
                const isSelected = optionId === value;
                return (
                  <button
                    key={optionId}
                    type="button"
                    onClick={() => handleSelect(optionId)}
                    className={`w-full text-left px-4 py-2 hover:bg-teal-50 transition-colors ${
                      isSelected
                        ? "bg-teal-100 text-teal-700 font-medium"
                        : "text-gray-900"
                    }`}
                  >
                    {getLabel(option)}
                  </button>
                );
              })
            ) : (
              <div className="px-4 py-8 text-center text-gray-500 text-sm">
                No results found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const API_BASE_URL = "https://ruh-tcreport.sfh.med.sa:9090/api/Dropdown";

export default function LocationDropdowns({
  onSelectionChange,
}: LocationDropdownsProps) {
  const [areas, setAreas] = useState<AreaOption[]>([]);
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [careProviders, setCareProviders] = useState<CareProviderOption[]>([]);

  const [selectedArea, setSelectedArea] = useState<number | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<number | null>(
    null
  );
  const [selectedCareProvider, setSelectedCareProvider] = useState<
    number | null
  >(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAreas();
  }, []);

  useEffect(() => {
    if (selectedArea) {
      fetchDepartments(selectedArea);
    } else {
      setDepartments([]);
      setSelectedDepartment(null);
    }
  }, [selectedArea]);

  useEffect(() => {
    if (selectedDepartment) {
      fetchCareProviders(selectedDepartment);
    } else {
      setCareProviders([]);
      setSelectedCareProvider(null);
    }
  }, [selectedDepartment]);

  useEffect(() => {
    if (onSelectionChange) {
      const areaCode = selectedArea
        ? areas.find((a) => a.id === selectedArea)?.code || null
        : null;
      const departmentCode = selectedDepartment
        ? departments.find((d) => d.id === selectedDepartment)?.code || null
        : null;
      const careProviderCode = selectedCareProvider
        ? careProviders.find((c) => c.id === selectedCareProvider)?.code || null
        : null;

      onSelectionChange({
        areaCode,
        departmentCode,
        careProviderCode,
      });
    }
  }, [
    selectedArea,
    selectedDepartment,
    selectedCareProvider,
    areas,
    departments,
    careProviders,
    onSelectionChange,
  ]);

  const fetchAreas = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/areas`);
      const result = await response.json();

      if (result.success) {
        setAreas(result.data);
      } else {
        setError("Failed to load areas");
      }
    } catch (err) {
      setError(
        "Error fetching areas: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async (areaId?: number) => {
    setLoading(true);
    setError(null);
    try {
      const url = areaId
        ? `${API_BASE_URL}/departments?areaId=${areaId}`
        : `${API_BASE_URL}/departments`;

      const response = await fetch(url);
      const result = await response.json();

      if (result.success) {
        setDepartments(result.data);
      } else {
        setError("Failed to load departments");
      }
    } catch (err) {
      setError(
        "Error fetching departments: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchCareProviders = async (departmentId?: number) => {
    setLoading(true);
    setError(null);
    try {
      const url = departmentId
        ? `${API_BASE_URL}/careproviders?departmentId=${departmentId}`
        : `${API_BASE_URL}/careproviders`;

      const response = await fetch(url);
      const result = await response.json();

      if (result.success) {
        setCareProviders(result.data);
      } else {
        setError("Failed to load care providers");
      }
    } catch (err) {
      setError(
        "Error fetching care providers: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAreaChange = (value: number | null) => {
    setSelectedArea(value);
    setSelectedDepartment(null);
    setSelectedCareProvider(null);
  };

  const handleDepartmentChange = (value: number | null) => {
    setSelectedDepartment(value);
    setSelectedCareProvider(null);
  };

  const handleCareProviderChange = (value: number | null) => {
    setSelectedCareProvider(value);
  };

  return (
    <div className="max-w-[99%] mx-auto p-6 bg-white rounded-lg shadow-lg">
      {error && (
        <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Area Dropdown */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Area
          </label>
          <SearchableDropdown
            options={areas}
            value={selectedArea}
            onChange={handleAreaChange}
            disabled={loading}
            placeholder="Select area"
            getLabel={(area) => area.label}
            getId={(area) => area.id}
          />
        </div>

        {/* Department Dropdown */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Department
          </label>
          <SearchableDropdown
            options={departments}
            value={selectedDepartment}
            onChange={handleDepartmentChange}
            disabled={loading || !selectedArea}
            placeholder="Select department"
            getLabel={(dept) => dept.label}
            getId={(dept) => dept.id}
          />
        </div>

        {/* Care Provider Dropdown */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Care Provider
          </label>
          <SearchableDropdown
            options={careProviders}
            value={selectedCareProvider}
            onChange={handleCareProviderChange}
            disabled={loading || !selectedDepartment}
            placeholder="Select provider"
            getLabel={(provider) => provider.label}
            getId={(provider) => provider.id}
          />
        </div>
      </div>

      {loading && (
        <div className="mt-4 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
          <p className="mt-2 text-sm text-gray-600">Loading...</p>
        </div>
      )}
    </div>
  );
}
