import { motion } from "framer-motion";
import {
  User,
  Settings,
  Lock,
  ChevronLeft,
} from "lucide-react";
import { SettingsCategory } from "../page";

interface CategoryNavProps {
  activeCategory: SettingsCategory;
  onCategoryChange: (category: SettingsCategory) => void;
}

interface CategoryItem {
  id: SettingsCategory;
  icon: React.ReactNode;
  label: string;
  subtitle: string;
}

const categories: CategoryItem[] = [
  {
    id: "profile",
    icon: <User className="w-5 h-5" />,
    label: "الملف الشخصي",
    subtitle: "الاسم، الصورة، البريد الإلكتروني",
  },
  {
    id: "preferences",
    icon: <Settings className="w-5 h-5" />,
    label: "التفضيلات",
    subtitle: "اللغة، الإشعارات، المظهر",
  },
  {
    id: "security",
    icon: <Lock className="w-5 h-5" />,
    label: "الأمان",
    subtitle: "تغيير كلمة المرور، تسجيل الخروج",
  },
];

export function CategoryNav({
  activeCategory,
  onCategoryChange,
}: CategoryNavProps) {
  return (
    <nav className="p-3 space-y-1">
      {categories.map((category) => {
        const isActive = activeCategory === category.id;

        return (
          <motion.button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={`
              w-full text-right rounded-[14px] p-4 transition-all duration-200
              ${
                isActive
                  ? "bg-white shadow-sm"
                  : "hover:bg-black/[0.03]"
              }
              relative overflow-hidden group
            `}
            whileTap={{ scale: 0.98 }}
          >
            {/* Active indicator */}
            {isActive && (
              <motion.div
                layoutId="activeIndicator"
                className="absolute right-0 top-0 bottom-0 w-1 bg-blue-600 rounded-l-full"
                transition={{ type: "spring", damping: 30, stiffness: 300 }}
              />
            )}

            <div className="flex items-center gap-3">
              {/* Icon container */}
              <div
                className={`
                flex items-center justify-center w-10 h-10 rounded-[10px]
                transition-colors duration-200
                ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "bg-black/[0.05] text-gray-500 group-hover:bg-black/[0.08]"
                }
              `}
              >
                {category.icon}
              </div>

              {/* Text content */}
              <div className="flex-1 min-w-0">
                <div
                  className={`
                  text-sm font-medium transition-colors duration-200
                  ${
                    isActive
                      ? "text-gray-900"
                      : "text-gray-900"
                  }
                `}
                >
                  {category.label}
                </div>
                <div className="text-xs text-gray-500 mt-0.5 truncate">
                  {category.subtitle}
                </div>
              </div>

              {/* Chevron */}
              <ChevronLeft
                className={`
                w-4 h-4 transition-all duration-200 flex-shrink-0
                ${
                  isActive
                    ? "text-blue-600 opacity-100"
                    : "text-gray-400 opacity-0 group-hover:opacity-100"
                }
              `}
              />
            </div>
          </motion.button>
        );
      })}
    </nav>
  );
}
