import { ExternalLink } from "lucide-react";

export default function SchemeCard({ scheme, accent }) {
  return (
    <div className="flex items-center justify-between bg-white rounded-2xl p-3 shadow-sm border border-white">
      <div>
        <p className="text-sm font-semibold text-gray-800">{scheme.name}</p>
        <p className="text-xs font-medium mt-0.5" style={{ color: accent }}>
          💰 {scheme.benefit}
        </p>
      </div>
      <a
        href={scheme.url}
        target="_blank"
        rel="noreferrer"
        className="w-8 h-8 rounded-xl flex items-center justify-center transition-all flex-shrink-0 ml-2"
        style={{ background: `${accent}15` }}
      >
        <ExternalLink className="w-3.5 h-3.5" style={{ color: accent }} />
      </a>
    </div>
  );
}