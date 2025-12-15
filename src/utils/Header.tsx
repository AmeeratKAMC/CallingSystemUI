import React from "react";

interface HeaderProps {
  heading: string;
}

const Header: React.FC<HeaderProps> = ({ heading }) => {
  return (
    <header className="flex flex-row flex-nowrap justify-around items-center py-2 bg-white border-2 border-[#3e3e3e] rounded-lg">
      <h1 className="text-center text-[2rem] font-extrabold font-['Tajawal_Bold',sans-serif]">
        Patient Calling List
      </h1>

      <div>
        <img src="./logo.png" alt="Logo" className="mb-1 max-h-[70px]" />
      </div>
      <h1 className="text-center text-[2rem] font-extrabold font-['Tajawal_Bold',sans-serif]">
        قائمة استدعاء المرضى
      </h1>
    </header>
  );
};

export default Header;
