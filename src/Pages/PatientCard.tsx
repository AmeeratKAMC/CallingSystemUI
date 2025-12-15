import React from "react";
import { FaUserDoctor } from "react-icons/fa6";
import { FaRegFolderClosed } from "react-icons/fa6";

interface PatientCallCardProps {
  clinicNumber: string | number;
  medicalRecord: string | number;
  callTime: string;
  size?: "large" | "small";
}

const PatientCallCard: React.FC<PatientCallCardProps> = ({
  clinicNumber,
  medicalRecord,
  callTime,
}) => {
  return (
    <div className="w-full h-full bg-[aliceblue] rounded-xl shadow-md p-[0.5vh] flex flex-col box-border border border-black text-[0.8vw] leading-none overflow-hidden">
      <div className="flex gap-[0.5vh] mb-[0.5vh] flex-[1.2] min-h-0">
        <div className="flex justify-between  items-center gap-[0.5vw] bg-[#108f9d] text-black rounded-lg px-[0.8vw] py-[0.4vh] flex-1 border border-[#0a6c75] min-w-0">
          <FaUserDoctor className="text-[1.5vw] flex-shrink-0" />
          <div className="font-bold text-[1.1vw] truncate">
            <div>Clinic</div>
            <div>العيادة</div>
          </div>
        </div>
        <div className="flex justify-between items-center gap-[0.5vw] bg-[#b38a03] text-black rounded-lg px-[0.8vw] py-[0.4vh] flex-1 border border-[#8a6802] min-w-0">
          <FaRegFolderClosed className="text-[1.5vw] flex-shrink-0" />
          <div className="font-bold text-[1.1vw] truncate">
            <div>Medical Record</div>
            <div>رقم الملف الطبي</div>
          </div>
        </div>
      </div>

      <div className="flex gap-[0.5vh] mb-[0.5vh] flex-[1]  min-h-0">
        <div className="flex items-center justify-center bg-white text-[#108f9d] font-bold rounded-lg flex-1 h-full text-[1.2vw] border border-[#0a6c75] overflow-hidden">
          {clinicNumber}
        </div>
        <div className="flex items-center justify-center bg-white text-[#b38a03] font-bold rounded-lg flex-1 h-full text-[1.2vw] border border-[#8a6802] overflow-hidden">
          {medicalRecord}
        </div>
      </div>

      <div className="flex justify-between text-black text-[0.9vw] flex-[0.6]">
        <span>Time Called</span>
        <span className="font-semibold">{callTime}</span>
        <span>وقت النداء</span>
      </div>
    </div>
  );
};

export default PatientCallCard;
