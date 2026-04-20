interface Props {
  name: string;
  date: string;
  venue: string;
  description?: string;
}

export default function EventHeader({ name, date, venue, description }: Props) {
  const formatted = new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-100 rounded-2xl p-6 mb-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">{name}</h1>
      <p className="text-rose-600 font-medium">{formatted}</p>
      <p className="text-gray-600 mt-1">{venue}</p>
      {description && <p className="text-gray-500 text-sm mt-2">{description}</p>}
    </div>
  );
}
