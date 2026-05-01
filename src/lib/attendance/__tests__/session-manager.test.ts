jest.mock('uuid', () => ({
  v4: () => 'test-session-id',
}));

import { AttendanceSessionManager } from '../session-manager';

describe('AttendanceSessionManager', () => {
  it('stores attendance scans locally without network calls', () => {
    const manager = new AttendanceSessionManager();
    const originalFetch = global.fetch;
    global.fetch = jest.fn() as any;

    manager.startSession({
      grade: '5',
      section: 'A',
      periodNumber: 1,
      teacherId: 'teacher-1',
      schoolId: 'school-1',
    });

    const scan = manager.addScan({
      studentId: '101',
      studentName: 'Student One',
      studentGrade: '5',
      studentSection: 'A',
      classStartTime: new Date(),
    });

    expect(scan.studentId).toBe('101');
    expect(scan.synced).toBe(false);
    expect(manager.getSession()?.scannedStudents).toHaveLength(1);
    expect(global.fetch).not.toHaveBeenCalled();

    global.fetch = originalFetch;
  });

  it('rejects duplicate scans before they enter the offline buffer', () => {
    const manager = new AttendanceSessionManager();

    manager.startSession({
      grade: '5',
      section: 'A',
      periodNumber: 1,
      teacherId: 'teacher-1',
      schoolId: 'school-1',
    });

    const params = {
      studentId: '101',
      classStartTime: new Date(),
    };

    manager.addScan(params);

    expect(() => manager.addScan(params)).toThrow('Student already scanned');
    expect(manager.getSession()?.scannedStudents).toHaveLength(1);
  });

  it('marks scans late when they happen after the configured threshold', () => {
    const manager = new AttendanceSessionManager();

    manager.startSession({
      grade: '5',
      section: 'A',
      periodNumber: 1,
      teacherId: 'teacher-1',
      schoolId: 'school-1',
    });

    const scan = manager.addScan({
      studentId: '101',
      classStartTime: new Date(Date.now() - 20 * 60 * 1000),
    });

    expect(scan.computedStatus).toBe('late');
  });
});
