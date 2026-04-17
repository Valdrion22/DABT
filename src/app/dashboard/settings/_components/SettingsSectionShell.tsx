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
    <div className="bg-white dark:bg-zinc-900 rounded-[18px] border border-black/[0.08] dark:border-zinc-800 overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-6 py-5 border-b border-black/[0.08] dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-[10px] bg-[#0071e3]/10 dark:bg-purple-950/50 text-[#0071e3] dark:text-purple-400">
            {icon}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#1d1d1f] dark:text-zinc-50">
              {title}
            </h2>
            <p className="text-sm text-[#86868b] dark:text-zinc-400 mt-0.5">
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
