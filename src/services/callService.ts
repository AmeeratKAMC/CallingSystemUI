import PatientCall from "../utils/PatientCall";

const BASE_URL = "https://ruh-tcreport.sfh.med.sa:9090/api/Calls";

export async function fetchCalls(): Promise<PatientCall[]> {
  const res = await fetch(`${BASE_URL}`);
  if (!res.ok) throw new Error("Failed to fetch calls");
  const data = await res.json();

  return data.map((item: any) => ({
    URN: item.queueNumber,
    clinicNumber: item.clinicNumber,
    timestamp: item.updateDateTime,
    action: item.action,
    department_Code: item.department_Code,
    PatientName: item.patientName,
  }));
}

export async function fetchLocationName(department: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/GetLocationName?Code=${department}`);
  if (!res.ok) throw new Error("Failed to fetch location name");
  const data = await res.json();

  if (Array.isArray(data) && data.length > 0 && data[0].location) {
    return data[0].location;
  }

  return "Location not found";
}
