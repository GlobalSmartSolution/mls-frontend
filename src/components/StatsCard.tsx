import React from "react";

interface Props {
  label: string;
  value: string | number;
}

const StatsCard: React.FC<Props> = ({ label, value }) => {
  const formattedValue =
    typeof value === "number" ? value.toLocaleString() : value;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-4 py-3">
      <p className="text-xs text-gray-500 uppercase tracking-wide">
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold text-gray-900 tabular-nums">
        {formattedValue}
      </p>
    </div>
  );
};

export default StatsCard;
