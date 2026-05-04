/**
 * Scanner Instructions
 * Mode-specific guidance for users
 */

'use client';

interface ScannerInstructionsProps {
  mode: 'single' | 'multi';
  scanMode: string;
}

export function ScannerInstructions({ mode, scanMode }: ScannerInstructionsProps) {
  const getInstructions = () => {
    if (scanMode === 'attendance') {
      return mode === 'multi'
        ? 'Position QR codes within frame • Scan multiple students quickly'
        : 'Center QR code in frame • Scan one student at a time';
    }
    
    if (scanMode === 'behavior') {
      return 'Scan student QR code • Then record behavior details';
    }
    
    if (scanMode === 'exit') {
      return 'Scan exit permit QR code • Verify student information';
    }
    
    return 'Position QR code within the frame to scan';
  };

  return (
    <div className="text-center space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
        {getInstructions()}
      </p>
      <p className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
        Use controls below to switch modes or complete scanning
      </p>
    </div>
  );
}
