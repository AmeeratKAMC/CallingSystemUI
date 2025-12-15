import React, { useState } from "react";
import {
  Upload,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileSpreadsheet,
} from "lucide-react";

interface UploadResult {
  message: string;
  areasInserted: number;
  departmentsInserted: number;
  careProvidersInserted: number;
}

export default function ExcelUploadComponent() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (
        selectedFile.type ===
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        selectedFile.type === "application/vnd.ms-excel"
      ) {
        setFile(selectedFile);
        setError(null);
        setResult(null);
      } else {
        setError("Please select a valid Excel file (.xlsx or .xls)");
        setFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file first");
      return;
    }

    setUploading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(
        "http://localhost:5207/api/FileUpload/upload",
        //"https://ruh-tcreport.sfh.med.sa:9090/api/FileUpload/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (response.ok) {
        setResult(data);
        setFile(null);
        const fileInput = document.getElementById(
          "fileInput"
        ) as HTMLInputElement;
        if (fileInput) {
          fileInput.value = "";
        }
      } else {
        setError(data.message || "Upload failed");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error occurred";
      setError("Network error: " + errorMessage);
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = async () => {
    try {
      const response = await fetch(
        "http://localhost:5207/api/FileUpload/download-template"
        //"https://ruh-tcreport.sfh.med.sa:9090/api/FileUpload/download-template"
      );

      if (!response.ok) {
        throw new Error("Failed to download template");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "SFH_Reports_Template.xlsx";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to download template";
      setError(errorMessage);
    }
  };

  const downloadCurrentData = async () => {
    try {
      const response = await fetch(
        "https://ruh-tcreport.sfh.med.sa:9090/api/FileUpload/DownloadCurrentData"
      );

      if (!response.ok) {
        throw new Error("Failed to download current data");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Location_Data_${
        new Date().toISOString().split("T")[0]
      }.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to download current data";
      setError(errorMessage);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <FileSpreadsheet className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-800">
              Patient Calling System - Location Setup
            </h1>
          </div>

          <div className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-blue-900">
                  Important Information
                </h3>
                <p className="text-sm text-blue-800 mt-1">
                  Excel file must contain three sheets: <strong>Areas</strong>,{" "}
                  <strong>Departments</strong>, and{" "}
                  <strong>CareProviders</strong>
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={downloadTemplate}
                className="w-full py-3 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <FileSpreadsheet className="w-5 h-5" />
                Download Empty Template
              </button>

              <button
                onClick={downloadCurrentData}
                className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <FileSpreadsheet className="w-5 h-5" />
                Download Current Location Data
              </button>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-500 transition-colors">
              <input
                id="fileInput"
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="fileInput"
                className="cursor-pointer flex flex-col items-center"
              >
                <Upload className="w-12 h-12 text-gray-400 mb-4" />
                <span className="text-lg font-medium text-gray-700 mb-2">
                  {file ? file.name : "Click to select Excel file"}
                </span>
                <span className="text-sm text-gray-500">
                  Supported formats: .xlsx, .xls
                </span>
              </label>
            </div>

            {file && (
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="w-full py-4 px-6 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium text-lg flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    Upload File
                  </>
                )}
              </button>
            )}

            {error && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-red-900">Error</h3>
                  <p className="text-sm text-red-800 mt-1">{error}</p>
                </div>
              </div>
            )}

            {result && (
              <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-green-900 mb-2">
                      Upload Successful!
                    </h3>
                    <div className="space-y-1 text-sm text-green-800">
                      <p>✓ Areas inserted: {result.areasInserted || 0}</p>
                      <p>
                        ✓ Departments inserted:{" "}
                        {result.departmentsInserted || 0}
                      </p>
                      <p>
                        ✓ Care Providers inserted:{" "}
                        {result.careProvidersInserted || 0}
                      </p>
                    </div>
                    {result.message && (
                      <p className="mt-2 text-sm font-medium text-green-900">
                        {result.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-3">
              Expected Excel Structure:
            </h3>

            <div className="space-y-4 text-sm">
              <div className="bg-white p-3 rounded border border-gray-200">
                <p className="font-semibold text-gray-700 mb-2">
                  • Sheet 1 (Areas):
                </p>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-xs">
                    <thead className="bg-blue-100">
                      <tr>
                        <th className="px-2 py-1 border">Area_Code</th>
                        <th className="px-2 py-1 border">Area_Desc_EN</th>
                        <th className="px-2 py-1 border">Area_Desc_AR</th>
                        <th className="px-2 py-1 border">Area_Name</th>
                        <th className="px-2 py-1 border">Is_Active</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="bg-white">
                        <td className="px-2 py-1 border text-center">A001</td>
                        <td className="px-2 py-1 border">
                          Emergency Department
                        </td>
                        <td className="px-2 py-1 border">قسم الطوارئ</td>
                        <td className="px-2 py-1 border">Emergency</td>
                        <td className="px-2 py-1 border text-center">1</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="px-2 py-1 border text-center">A002</td>
                        <td className="px-2 py-1 border">Outpatient Clinics</td>
                        <td className="px-2 py-1 border">العيادات الخارجية</td>
                        <td className="px-2 py-1 border">Outpatient</td>
                        <td className="px-2 py-1 border text-center">1</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white p-3 rounded border border-gray-200">
                <p className="font-semibold text-gray-700 mb-2">
                  • Sheet 2 (Departments):
                </p>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-xs">
                    <thead className="bg-green-100">
                      <tr>
                        <th className="px-2 py-1 border">Area_Code</th>
                        <th className="px-2 py-1 border">Department_Code</th>
                        <th className="px-2 py-1 border">Department_Desc_EN</th>
                        <th className="px-2 py-1 border">Department_Desc_AR</th>
                        <th className="px-2 py-1 border">Department_Name</th>
                        <th className="px-2 py-1 border">Is_Active</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="bg-white">
                        <td className="px-2 py-1 border text-center">A001</td>
                        <td className="px-2 py-1 border text-center">D001</td>
                        <td className="px-2 py-1 border">Emergency Medicine</td>
                        <td className="px-2 py-1 border">طب الطوارئ</td>
                        <td className="px-2 py-1 border">ER Med</td>
                        <td className="px-2 py-1 border text-center">1</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="px-2 py-1 border text-center">A001</td>
                        <td className="px-2 py-1 border text-center">D002</td>
                        <td className="px-2 py-1 border">Trauma Unit</td>
                        <td className="px-2 py-1 border">وحدة الصدمات</td>
                        <td className="px-2 py-1 border">Trauma</td>
                        <td className="px-2 py-1 border text-center">1</td>
                      </tr>
                      <tr className="bg-white">
                        <td className="px-2 py-1 border text-center">A002</td>
                        <td className="px-2 py-1 border text-center">D003</td>
                        <td className="px-2 py-1 border">General Practice</td>
                        <td className="px-2 py-1 border">الممارسة العامة</td>
                        <td className="px-2 py-1 border">GP Clinic</td>
                        <td className="px-2 py-1 border text-center">1</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white p-3 rounded border border-gray-200">
                <p className="font-semibold text-gray-700 mb-2">
                  • Sheet 3 (CareProviders):
                </p>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-xs">
                    <thead className="bg-yellow-100">
                      <tr>
                        <th className="px-2 py-1 border">Department_Code</th>
                        <th className="px-2 py-1 border">CareProvider_Code</th>
                        <th className="px-2 py-1 border">
                          CareProvider_Desc_EN
                        </th>
                        <th className="px-2 py-1 border">
                          CareProvider_Desc_AR
                        </th>
                        <th className="px-2 py-1 border">Is_Active</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="bg-white">
                        <td className="px-2 py-1 border text-center">D001</td>
                        <td className="px-2 py-1 border text-center">CP001</td>
                        <td className="px-2 py-1 border">
                          Dr. Ahmed Ali - Room 101
                        </td>
                        <td className="px-2 py-1 border">
                          د. أحمد علي - غرفة 101
                        </td>
                        <td className="px-2 py-1 border text-center">1</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="px-2 py-1 border text-center">D001</td>
                        <td className="px-2 py-1 border text-center">CP002</td>
                        <td className="px-2 py-1 border">
                          Dr. Sarah Mohammed - Room 102
                        </td>
                        <td className="px-2 py-1 border">
                          د. سارة محمد - غرفة 102
                        </td>
                        <td className="px-2 py-1 border text-center">1</td>
                      </tr>
                      <tr className="bg-white">
                        <td className="px-2 py-1 border text-center">D002</td>
                        <td className="px-2 py-1 border text-center">CP003</td>
                        <td className="px-2 py-1 border">Nurse Station A</td>
                        <td className="px-2 py-1 border">محطة التمريض أ</td>
                        <td className="px-2 py-1 border text-center">1</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200 space-y-2">
                <p className="text-xs text-blue-900">
                  <strong>📋 Important Notes:</strong>
                </p>
                <ul className="text-xs text-blue-800 space-y-1 ml-4">
                  <li>
                    • <strong>Is_Active:</strong> Use <strong>1</strong> for
                    active locations, <strong>0</strong> for inactive
                  </li>
                  <li>
                    • <strong>Area_Code</strong> links Departments to Areas
                  </li>
                  <li>
                    • <strong>Department_Code</strong> links CareProviders to
                    Departments
                  </li>
                  <li>
                    • <strong>⚠️ CRITICAL:</strong> Department codes must match{" "}
                    <strong>TrakCare Location codes</strong> exactly
                  </li>
                  <li>
                    • <strong>⚠️ CRITICAL:</strong> CareProvider codes must
                    match <strong>TrakCare Resource codes</strong> exactly
                  </li>
                  <li>
                    • Ensure all codes are unique within their respective sheets
                  </li>
                  <li>
                    • Arabic descriptions are optional but recommended for
                    better user experience
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
