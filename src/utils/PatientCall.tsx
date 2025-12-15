export interface PatientCall {
  URN: string;
  clinicNumber: string;
  timestamp: number;
  action: string;
  PatientName: string;
  department_Code: string;
}

export default PatientCall;
