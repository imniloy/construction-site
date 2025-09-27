import { useState, useEffect, useRef } from "react";
import { FaChevronDown, FaChevronRight } from "react-icons/fa";

export default function CategoryDropdown({
  categories,
  selectedCategoryId,
  onSelect,
}: {
  categories: any[];
  selectedCategoryId: string;
  onSelect: (id: string, name: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [expanded, setExpanded] = useState<{ [key: string]: boolean }>({});
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedName = (() => {
    const findCategory = (cats: any[]): string | null => {
      for (let cat of cats) {
        if (cat.id === selectedCategoryId) return cat.name;
        if (cat.children?.length) {
          const name = findCategory(cat.children);
          if (name) return name;
        }
      }
      return null;
    };
    return findCategory(categories) || "Select Category";
  })();

  const toggleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(e.target as Node)
    ) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const renderOptions = (cats: any[], level = 0) =>
    cats.map((cat) => {
      const isSelected = cat.id === selectedCategoryId;
      const isExpanded = expanded[cat.id];
      return (
        <div key={cat.id}>
          <div
            className={`flex items-center justify-between px-3 py-2 rounded transition-all cursor-pointer hover:bg-orange-50 ${
              isSelected ? "bg-orange-100 text-[#FA8C01] font-medium" : ""
            }`}
            style={{ paddingLeft: `${level * 20 + 12}px` }}
          >
            <span
              onClick={() => {
                onSelect(cat.id, cat.name);
                setIsOpen(false);
              }}
              className="flex-1 truncate"
            >
              {cat.name}
            </span>
            {cat.children?.length > 0 && (
              <span
                onClick={() => toggleExpand(cat.id)}
                className={`transition-transform duration-200 ml-2 ${
                  isExpanded ? "rotate-90" : ""
                }`}
              >
                <FaChevronRight size={12} className="text-gray-500" />
              </span>
            )}
          </div>
          <div
            className={`ml-2 transition-all duration-300 ease-in-out overflow-hidden ${
              isExpanded ? "max-h-96 opacity-100 mt-1" : "max-h-0 opacity-0"
            }`}
          >
            {cat.children?.length > 0 && renderOptions(cat.children, level + 1)}
          </div>
        </div>
      );
    });

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        type="button" // ✅ Prevents form submission
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full bg-white border border-gray-300 hover:border-[#FA8C01] px-4 py-2 rounded-md shadow-sm flex justify-between items-center transition"
      >
        <span className="truncate text-gray-700">{selectedName}</span>
        <FaChevronDown
          className={`ml-2 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          size={14}
        />
      </button>

      <div
        className={`absolute z-50 mt-2 w-full overflow-hidden bg-white border border-gray-200 rounded-md shadow-lg text-sm transition-all duration-300 ease-in-out
    ${isOpen ? "max-h-64 opacity-100" : "max-h-0 opacity-0 pointer-events-none"}
  `}
      >
        <div className="overflow-y-auto max-h-64">
          {renderOptions(categories)}
        </div>
      </div>
    </div>
  );
}
