import React from "react";
import PatientCall from "./PatientCall";

interface PopupCallProps {
  popupCall: PatientCall;
  showPopup: boolean;
}

const PopupCall: React.FC<PopupCallProps> = ({ popupCall, showPopup }) => {
  if (!showPopup || !popupCall) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        backgroundColor: "white",
        padding: "20px",
        borderRadius: "10px",
        boxShadow: "0 0 10px rgba(0,0,0,0.5)",
        zIndex: 9999,
        width: "100%",
        maxWidth: "650px",
        textAlign: "center",
      }}
    >
      <h2
        style={{
          fontSize: "24px",
          fontWeight: "bold",
          marginBottom: "10px",
        }}
      >
        النداء الآن
      </h2>

      <div
        style={{
          fontSize: "48px",
          fontWeight: "bold",
          marginBottom: "10px",
        }}
        className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-4 py-2 rounded-lg"
      >
        {popupCall.URN}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "22px",
          marginTop: "15px",
          marginBottom: "10px",
          width: "100%",
          transform: "scale(1)",
          transformOrigin: "center",
        }}
      >
        <div style={{ flex: 1, textAlign: "left" }}>Please go to room no</div>

        <div
          style={{
            fontSize: "32px",
            fontWeight: "bold",
            minWidth: "80px",
          }}
        >
          {popupCall.clinicNumber}
        </div>

        <div style={{ flex: 1, textAlign: "right" }}>
          الرجاء الذهاب الى غرفة رقم
        </div>
      </div>
    </div>
  );
};

export default PopupCall;
