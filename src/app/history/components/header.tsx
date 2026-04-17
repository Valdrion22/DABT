import { Download, Sparkles } from "lucide-react";

export function Header() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 rounded-3xl p-8 shadow-xl">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-400/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
      
      <div className="relative flex items-center justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-black text-white tracking-tight">
              History Logbook
            </h1>
          </div>
          <p className="text-blue-100 text-lg font-medium">
            Your complete teaching activity timeline ✨
          </p>
        </div>
        
        <button className="group flex items-center gap-2 px-6 py-3 bg-white text-blue-600 font-bold rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-lg hover:shadow-xl">
          <Download className="w-5 h-5 group-hover:animate-bounce" />
          Export
        </button>
      </div>
    </div>
  );
}
