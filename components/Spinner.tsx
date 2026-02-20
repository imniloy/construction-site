import { COLORS } from "@/config/colors";

export default function Spinner() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-100 dark:bg-gray-900/80 backdrop-blur-sm">
      <div 
        className="h-14 w-14 animate-spin rounded-full border-4 border-t-transparent shadow-md"
        style={{ borderColor: COLORS.accent, borderTopColor: "transparent" }}
      />
    </div>
  );
}
