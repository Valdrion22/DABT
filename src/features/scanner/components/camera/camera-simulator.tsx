'use client';

interface CameraSimulatorProps {
  isScanning?: boolean;
}

export default function CameraSimulator({ isScanning = false }: CameraSimulatorProps) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl bg-zinc-900">
      <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 via-zinc-900 to-black" />
      <div className="absolute inset-0 opacity-20 [background:radial-gradient(circle_at_20%_20%,#a855f7_0%,transparent_40%),radial-gradient(circle_at_80%_80%,#22d3ee_0%,transparent_35%)]" />
      {isScanning ? (
        <div className="absolute inset-x-10 top-1/2 h-0.5 -translate-y-1/2 bg-gradient-to-r from-transparent via-violet-400 to-transparent" />
      ) : null}
    </div>
  );
}
