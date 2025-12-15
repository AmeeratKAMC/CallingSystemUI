import React from "react";
import LiveClock from "./Clock";

interface HeaderProps {
  arabicTitle?: string;
  englishTitle?: string;
}

const Header: React.FC<HeaderProps> = ({ arabicTitle, englishTitle }) => {
  const finalArabicTitle =
    arabicTitle && arabicTitle.trim() !== ""
      ? arabicTitle
      : "قائمة نداء المرضى للعيادات";
  const finalEnglishTitle =
    englishTitle && englishTitle.trim() !== ""
      ? englishTitle
      : "PATIENT CALLING LIST FOR CLINICS";

  return (
    <header className="flex items-center justify-between bg-gradient-to-r from-teal-500 to-teal-600 text-white p-2 shadow-md relative">
      <div className="text-lg font-light">
        <LiveClock />
      </div>

      <h1 className="text-xl font-extrabold tracking-wide uppercase text-center absolute left-1/2 transform -translate-x-1/2 whitespace-nowrap">
        {finalArabicTitle} <br /> {finalEnglishTitle}
      </h1>

      <img
        src="SFH-Logo-White-Normal-PNG.png"
        alt="Hospital Logo"
        className="h-16 drop-shadow-md"
      />
    </header>
  );
};

export default Header;
