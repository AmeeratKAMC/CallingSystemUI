import React from "react";

type Props = {
  Department: string;
  locationName: string | null;
};

export default function LocationFooter({ Department, locationName }: Props) {
  if (Department.length === 0) return null;
  return (
    <footer className="w-full text-center text-sm text-gray-600 mt-4">
      {locationName ? locationName : "Loading location..."}
    </footer>
  );
}
