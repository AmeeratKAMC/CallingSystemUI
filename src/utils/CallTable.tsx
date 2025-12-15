type PatientCall = {
  URN: string;
  clinicNumber: string;
  timestamp: number;
  action: string;
  PatientName: string;
  department_Code: string;
};

type Props = {
  data: PatientCall[];
  highlightedUrn: string | null;
  tableKey: string;
};

export default function CallTable({ data, highlightedUrn, tableKey }: Props) {
  return (
    <div key={tableKey} className="bg-white rounded-xl shadow-lg p-3">
      <table className="min-w-full border-collapse">
        <thead>
          <tr className="bg-gradient-to-r text-lg from-teal-500 to-teal-600 text-white">
            <th className="px-4 py-2 text-center text-2xl">
              Calling Time | وقت النداء
            </th>
            <th className="px-4 py-2 text-center text-2xl">
              Room no <br /> غرفة رقم
            </th>
            <th className="px-4 py-2 text-center text-2xl">
              Calling no | رقم النداء
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((call, i) => (
            <tr
              key={i}
              className={`border-b border-gray-200 ${
                call.URN === highlightedUrn ? "animate-pulse bg-yellow-100" : ""
              }`}
            >
              <td className="px-1 py-1 text-center text-5xl font-bold">
                {new Date(call.timestamp).toLocaleTimeString("en-GB", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </td>
              <td className="px-1 py-1 text-center text-5xl font-bold">
                {call.clinicNumber}
              </td>
              <td className="px-1 py-1 text-center text-5xl font-bold">
                {call.URN}
              </td>
            </tr>
          ))}
          {data.length === 0 && <tr />}
        </tbody>
      </table>
    </div>
  );
}
