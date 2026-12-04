import { motion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import SchemeCard from "./SchemeCard";

export default function CategoryCard({
  cat,
  index,
  isExpanded,
  onToggle,
  schemeData,
  onSchemeFinder,
}) {
  const schemesList = schemeData[cat.apiKey] || cat.schemes;

  return (
    <div
      className={`card-hover rounded-3xl border bg-gradient-to-br ${cat.color} ${cat.border} overflow-hidden`}
    >
      <button onClick={onToggle} className="w-full p-5 text-left">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-2xl">
              {cat.icon}
            </div>
            <div>
              <h3 className="font-bold text-gray-900">{cat.title}</h3>
              <p className="text-xs text-gray-500">
                {schemesList.length} schemes available
              </p>
            </div>
          </div>
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </button>

      {isExpanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          className="border-t border-black/5 px-5 pb-5 pt-3 space-y-2.5 bg-white/60"
        >
          {schemesList.map((scheme, j) => (
            <SchemeCard key={j} scheme={scheme} accent={cat.accent} />
          ))}
          <button
            onClick={onSchemeFinder}
            className="w-full text-center text-sm font-semibold py-2 hover:underline"
            style={{ color: cat.accent }}
          >
            Find more {cat.title.toLowerCase()} schemes with AI →
          </button>
        </motion.div>
      )}
    </div>
  );
}