import React from "react";

export default function CallHeader() {
  return (
    <div className="flex w-11/12 mx-auto items-center justify-between gap-10">
      <div className="text-2xl font-bold text-gray-800 text-center">
        Please wait until your calling number is called
      </div>
      <div className="text-2xl font-bold text-gray-800 text-center">
        يرجي الانتظار حتى يتم منادة رقم النداء الخاص بك
      </div>
    </div>
  );
}
