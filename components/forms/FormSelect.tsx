type FormSelectProps = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  getOptionLabel?: (value: string) => string;
};

export default function FormSelect({
  label,
  value,
  options,
  onChange,
  getOptionLabel,
}: FormSelectProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-gray-900">
        {label}
      </span>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-[#D7E6E4]/60 bg-[#F7FBFA] px-4 py-3 text-[#073D4D] outline-none focus:border-[#168A96]"
      >
        {options.map((option) => (
          <option key={option} value={option} className="text-gray-900">
            {getOptionLabel ? getOptionLabel(option) : option}
          </option>
        ))}
      </select>
    </label>
  );
}
