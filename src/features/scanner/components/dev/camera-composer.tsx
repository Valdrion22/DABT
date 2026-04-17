'use client';

/**
 * Camera Composer - Advanced Dev Tool
 * Desktop-only visual QR code composer for testing multi-scan
 * Drag students, position QR codes, resize, and send to scanner
 */

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Send, RotateCcw, Camera } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { apiService, type Student } from '@/lib/services/api.service';
import { generateStudentQrData } from '@/lib/qr/student-qr';

export interface QRInstance {
  id: string;
  student: Student;
  x: number;
  y: number;
  size: number;
  rotation: number;
}

interface CameraComposerProps {
  onSendToScanner: (qrInstances: QRInstance[]) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function CameraComposer({ onSendToScanner, isOpen, onClose }: CameraComposerProps) {
  const [qrInstances, setQrInstances] = useState<QRInstance[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDraggingFromList, setIsDraggingFromList] = useState(false);
  const [draggedStudent, setDraggedStudent] = useState<Student | null>(null);
  const [isSending, setIsSending] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    
    let cancelled = false;
    (async () => {
      try {
        // TODO: Replace with actual school UUID
        const roster = await apiService.getStudentsByClass('00000000-0000-0000-0000-000000000001', 10, '7');
        if (!cancelled) setStudents(roster);
      } catch (e) {
        console.error('Failed to load students for camera composer', e);
        if (!cancelled) setStudents([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDragStart = (student: Student) => {
    setIsDraggingFromList(true);
    setDraggedStudent(student);
  };

  const handleDragEnd = () => {
    setIsDraggingFromList(false);
    setDraggedStudent(null);
  };

  const handleCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!draggedStudent || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newInstance: QRInstance = {
      id: `qr-${Date.now()}-${Math.random()}`,
      student: draggedStudent,
      x: Math.max(0, Math.min(90, x)),
      y: Math.max(0, Math.min(90, y)),
      size: 15,
      rotation: 0
    };

    setQrInstances([...qrInstances, newInstance]);
    setDraggedStudent(null);
    setIsDraggingFromList(false);
  };

  const handleCanvasDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const removeQR = (id: string) => {
    setQrInstances(qrInstances.filter(qr => qr.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const updateQR = (id: string, updates: Partial<QRInstance>) => {
    setQrInstances(qrInstances.map(qr => 
      qr.id === id ? { ...qr, ...updates } : qr
    ));
  };

  const clearAll = () => {
    setQrInstances([]);
    setSelectedId(null);
  };

  const sendToScanner = async () => {
    setIsSending(true);
    
    // Send all QR instances at once for instant scanning
    onSendToScanner(qrInstances);
    console.log(`🎉 Sent ${qrInstances.length} QR code(s) to scanner`);
    
    // Brief delay for visual feedback
    await new Promise(resolve => setTimeout(resolve, 300));
    setIsSending(false);
    onClose();
  };

  const selectedQR = qrInstances.find(qr => qr.id === selectedId);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <Camera className="w-7 h-7" />
              Camera Composer - Multi-Scan Testing
            </h2>
            <p className="text-purple-100 text-sm mt-1">
              Drag students to canvas, position QR codes, and test scanner detection
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Student List Sidebar */}
          <div className="w-80 bg-zinc-50 border-r border-zinc-200 overflow-y-auto">
            <div className="p-4 bg-white border-b border-zinc-200 sticky top-0 z-10">
              <h3 className="font-bold text-zinc-900 mb-1">Grade 7 Students</h3>
              <p className="text-xs text-zinc-500">Drag to canvas to add QR code</p>
            </div>
            <div className="p-4 space-y-2">
              {students.map(student => (
                <div
                  key={student.id}
                  draggable
                  onDragStart={() => handleDragStart(student)}
                  onDragEnd={handleDragEnd}
                  className="p-3 bg-white rounded-lg border-2 border-zinc-200 hover:border-purple-400 hover:shadow-md cursor-move transition-all"
                >
                  <div className="font-semibold text-sm text-zinc-900">
                    {student.full_name_ar}
                  </div>
                  <div className="text-xs text-zinc-500 mt-1">
                    {student.full_name_en}
                  </div>
                  <div className="text-xs text-zinc-400 mt-1">
                    ID: {student.person_id}
                  </div>
                  {student.card_type === 'pulse' && (
                    <div className="mt-2">
                      <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full">
                        Pulse
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Canvas Area */}
          <div className="flex-1 flex flex-col">
            {/* Canvas */}
            <div className="flex-1 p-6 overflow-hidden">
              <div
                ref={canvasRef}
                onDrop={handleCanvasDrop}
                onDragOver={handleCanvasDragOver}
                className="relative w-full h-full bg-gradient-to-br from-zinc-800 via-zinc-700 to-zinc-900 rounded-xl overflow-hidden shadow-inner"
                style={{
                  backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(139, 92, 246, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(139, 92, 246, 0.1) 0%, transparent 50%)'
                }}
              >
                {/* Grid overlay */}
                <div className="absolute inset-0 opacity-10"
                  style={{
                    backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                    backgroundSize: '50px 50px'
                  }}
                />

                {/* Drop hint */}
                {qrInstances.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-white/50">
                      <Camera className="w-16 h-16 mx-auto mb-4" />
                      <p className="text-lg font-medium">Drag students here</p>
                      <p className="text-sm mt-2">Position multiple QR codes to test multi-scan</p>
                    </div>
                  </div>
                )}

                {/* QR Instances */}
                {qrInstances.map(qr => (
                  <QRInstanceComponent
                    key={qr.id}
                    qr={qr}
                    isSelected={selectedId === qr.id}
                    onSelect={() => setSelectedId(qr.id)}
                    onUpdate={(updates) => updateQR(qr.id, updates)}
                    onRemove={() => removeQR(qr.id)}
                    canvasRef={canvasRef}
                  />
                ))}

                {/* Stats overlay */}
                <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-sm">
                  <span className="font-bold">{qrInstances.length}</span> QR codes in frame
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="p-6 bg-white border-t border-zinc-200">
              <div className="flex items-center justify-between">
                <div className="flex gap-3">
                  <button
                    onClick={clearAll}
                    disabled={qrInstances.length === 0}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-100 text-zinc-700 rounded-lg hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Clear All
                  </button>
                </div>

                <button
                  onClick={sendToScanner}
                  disabled={qrInstances.length === 0 || isSending}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
                >
                  {isSending ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Send to Scanner ({qrInstances.length})
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Properties Panel */}
          {selectedQR && (
            <div className="w-80 bg-zinc-50 border-l border-zinc-200 overflow-y-auto">
              <div className="p-4 bg-white border-b border-zinc-200 sticky top-0 z-10">
                <h3 className="font-bold text-zinc-900">QR Properties</h3>
              </div>
              <div className="p-4 space-y-4">
                {/* Student Info */}
                <div className="p-4 bg-white rounded-lg border border-zinc-200">
                  <div className="font-semibold text-zinc-900 mb-1">
                    {selectedQR.student.full_name_ar}
                  </div>
                  <div className="text-sm text-zinc-600">
                    {selectedQR.student.full_name_en}
                  </div>
                  <div className="text-xs text-zinc-500 mt-2">
                    ID: {selectedQR.student.person_id}
                  </div>
                </div>

                {/* Size Control */}
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    Size: {selectedQR.size}%
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="40"
                    value={selectedQR.size}
                    onChange={(e) => updateQR(selectedQR.id, { size: Number(e.target.value) })}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-zinc-500 mt-1">
                    <span>Small</span>
                    <span>Large</span>
                  </div>
                </div>

                {/* Rotation Control */}
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    Rotation: {selectedQR.rotation}°
                  </label>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={selectedQR.rotation}
                    onChange={(e) => updateQR(selectedQR.id, { rotation: Number(e.target.value) })}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-zinc-500 mt-1">
                    <span>-180°</span>
                    <span>0°</span>
                    <span>180°</span>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => updateQR(selectedQR.id, { rotation: 0 })}
                      className="flex-1 px-3 py-1.5 text-xs bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors"
                    >
                      Reset
                    </button>
                    <button
                      onClick={() => updateQR(selectedQR.id, { rotation: selectedQR.rotation + 90 })}
                      className="flex-1 px-3 py-1.5 text-xs bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors"
                    >
                      +90°
                    </button>
                  </div>
                </div>

                {/* Position */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      X Position
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={Math.round(selectedQR.x)}
                      onChange={(e) => updateQR(selectedQR.id, { x: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Y Position
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={Math.round(selectedQR.y)}
                      onChange={(e) => updateQR(selectedQR.id, { y: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
                    />
                  </div>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => removeQR(selectedQR.id)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <X className="w-4 h-4" />
                  Remove QR Code
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function QRInstanceComponent({
  qr,
  isSelected,
  onSelect,
  onUpdate,
  onRemove,
  canvasRef
}: {
  qr: QRInstance;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<QRInstance>) => void;
  onRemove: () => void;
  canvasRef: React.RefObject<HTMLDivElement | null>;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect();
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const deltaX = ((e.clientX - dragStart.x) / rect.width) * 100;
      const deltaY = ((e.clientY - dragStart.y) / rect.height) * 100;

      const newX = Math.max(0, Math.min(100 - qr.size, qr.x + deltaX));
      const newY = Math.max(0, Math.min(100 - qr.size, qr.y + deltaY));

      onUpdate({ x: newX, y: newY });
      setDragStart({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart, qr, onUpdate, canvasRef]);

  const qrData = generateStudentQrData({
    person_id: qr.student.person_id,
    id: qr.student.id,
    school_id: qr.student.school_id,
    card_type: qr.student.card_type
  });

  return (
    <motion.div
      className={`absolute cursor-move select-none ${isSelected ? 'z-10' : 'z-0'}`}
      style={{
        left: `${qr.x}%`,
        top: `${qr.y}%`,
        width: `${qr.size}%`,
        aspectRatio: '1',
        transform: `rotate(${qr.rotation}deg)`
      }}
      onMouseDown={handleMouseDown}
      whileHover={{ scale: 1.05 }}
      animate={isSelected ? { scale: 1.1 } : { scale: 1 }}
    >
      {/* Selection border */}
      {isSelected && (
        <div className="absolute -inset-2 border-4 border-purple-500 rounded-lg animate-pulse" />
      )}

      {/* QR Code */}
      <div className="relative w-full h-full bg-white rounded-lg shadow-2xl p-2 border-4 border-white">
        <QRCodeSVG
          value={qrData}
          size={256}
          level="H"
          className="w-full h-full"
        />

        {/* Student label */}
        <div className="absolute -bottom-8 left-0 right-0 text-center">
          <div className="inline-block bg-black/70 backdrop-blur-sm text-white text-xs px-2 py-1 rounded">
            {qr.student.full_name_ar.split(' ')[0]}
          </div>
        </div>

        {/* Remove button */}
        {isSelected && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="absolute -top-3 -right-3 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 shadow-lg"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
}
