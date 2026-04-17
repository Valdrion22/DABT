'use client';

import { useState } from 'react';
import CameraComposer, { type QRInstance } from '@/features/scanner/components/dev/camera-composer';
import { Camera } from 'lucide-react';

export default function CameraComposerDemoPage() {
  const [isComposerOpen, setIsComposerOpen] = useState(false);

  const handleSendToScanner = (qrInstances: QRInstance[]) => {
    console.log('📸 Received QR instances from composer:', qrInstances);
    alert(`Received ${qrInstances.length} QR code(s) from composer!`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-zinc-900 mb-2">
            Camera Composer Demo
          </h1>
          <p className="text-lg text-zinc-600">
            Visual QR code testing tool for multi-scan development
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-lg p-8 mb-8">
          <div className="flex items-center justify-center">
            <button
              onClick={() => setIsComposerOpen(true)}
              className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-2xl hover:from-purple-700 hover:to-purple-800 transition-all shadow-lg hover:shadow-xl text-lg font-semibold"
            >
              <Camera className="w-6 h-6" />
              Open Camera Composer
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-zinc-900 mb-4">
            What is Camera Composer?
          </h2>
          <div className="space-y-4 text-zinc-700">
            <p>
              Camera Composer is a desktop-only visual testing tool for the QR multi-scan feature.
              It allows you to position multiple QR codes on a simulated camera canvas and test
              how the scanner handles them.
            </p>

            <h3 className="text-lg font-semibold text-zinc-900 mt-6 mb-3">
              Features:
            </h3>
            <ul className="space-y-2 list-disc list-inside">
              <li>Drag students from the list to add QR codes to the canvas</li>
              <li>Position, resize, and rotate QR codes freely</li>
              <li>Test multi-scan detection with multiple cards at once</li>
              <li>Simulate different angles and distances</li>
              <li>Send composed scene to scanner for instant testing</li>
            </ul>

            <h3 className="text-lg font-semibold text-zinc-900 mt-6 mb-3">
              How to Use:
            </h3>
            <ol className="space-y-2 list-decimal list-inside">
              <li>Click "Open Camera Composer" above</li>
              <li>Drag student cards from the left sidebar onto the canvas</li>
              <li>Click a QR code to select it and adjust properties in the right panel</li>
              <li>Position multiple QR codes to simulate a classroom sweep</li>
              <li>Click "Send to Scanner" to test detection</li>
            </ol>

            <div className="mt-6 p-4 bg-purple-50 rounded-xl border border-purple-200">
              <p className="text-sm text-purple-900">
                <strong>Note:</strong> This tool is designed for desktop development only.
                It requires a screen width of at least 1024px.
              </p>
            </div>
          </div>
        </div>
      </div>

      <CameraComposer
        isOpen={isComposerOpen}
        onClose={() => setIsComposerOpen(false)}
        onSendToScanner={handleSendToScanner}
      />
    </div>
  );
}
