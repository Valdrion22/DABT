import { ReactNode } from "react";

interface SettingsSectionShellProps {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}

export function SettingsSectionShell({
  icon,
  title,
  description,
  children,
}: SettingsSectionShellProps) {
  return (
    <div className="bg-white rounded-[18px] border border-black/[0.08] overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-6 py-5 border-b border-black/[0.08]">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-[10px] bg-blue-50 text-blue-600">
            {icon}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {title}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {description}
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">{children}</div>
    </div>
  );
}
