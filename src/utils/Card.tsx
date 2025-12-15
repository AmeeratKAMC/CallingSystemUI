type NestedCardProps = {
  Urn?: string | null;
  Clinic?: string | null;
  bgColor?: string;
};

const NestedCard = ({
  Urn: URN = null,
  Clinic: Clinic = null,
  bgColor = "bg-teal-700",
}: NestedCardProps) => {
  return (
    <div className="flex flex-col justify-between sm:flex-row bg-white border border-[#cdb38a]  rounded-xl p-2 sm:p-4 items-center w-full h-auto sm:h-14 max-w-full">
      <div className="w-full sm:w-1/2 h-14 sm:h-20 rounded-xl flex items-center justify-evenly">
        <h2 className="font-bold text-lg sm:text-xl text-black text-center">
          {URN ?? ""}
        </h2>
      </div>
      <div
        className={`${bgColor} w-full sm:w-4/12  h-12 sm:h-19 rounded-xl flex items-center justify-center mt-1 sm:mt-0`}
      >
        <span className="text-white text-lg sm:text-xl font-semibold">
          {Clinic ?? ""}
        </span>
      </div>
    </div>
  );
};

export default NestedCard;
