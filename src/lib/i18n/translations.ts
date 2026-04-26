/**
 * Comprehensive Translation System
 * Supports Arabic and English for all dashboard pages and components
 */

export type Language = 'en' | 'ar';

export interface Translations {
  // Common
  common: {
    loading: string;
    error: string;
    success: string;
    cancel: string;
    save: string;
    delete: string;
    edit: string;
    view: string;
    search: string;
    filter: string;
    export: string;
    import: string;
    refresh: string;
    back: string;
    next: string;
    previous: string;
    submit: string;
    close: string;
    confirm: string;
    yes: string;
    no: string;
    all: string;
    none: string;
    select: string;
    clear: string;
    apply: string;
    reset: string;
  };

  // Navigation
  nav: {
    dashboard: string;
    attendance: string;
    behavior: string;
    exits: string;
    students: string;
    history: string;
    settings: string;
    scanner: string;
    findStudent: string;
    principal: string;
    teacher: string;
  };

  // Dashboard
  dashboard: {
    welcome: string;
    overview: string;
    todayStats: string;
    recentActivity: string;
    quickActions: string;
    currentClass: string;
    inClass: string;
    noClass: string;
    viewAll: string;
    reports: string;
    analytics: string;
    needsAttention: string;
    topPerformers: string;
    incidentBreakdown: string;
    historyLogbook: string;
    searchEvents: string;
    latestIncidents: string;
    mostCommonBehaviors: string;
    excellentBehavior: string;
    studentsRequiringSupport: string;
    goodBehavior: string;
    badBehavior: string;
    pickBehavior: string;
    recordBehaviorIncident: string;
    documentStudentBehavior: string;
    behaviorHistory: string;
    recentIncidentsAndPatterns: string;
    recentIncidents: string;
    noRecentIncidents: string;
    whatDidStudentDoWell: string;
    whatWasViolation: string;
    noIncidentsFound: string;
    tryAdjustingFilters: string;
    incidentsCount: string;
    selectStudentToViewHistory: string;
    noStudentSelected: string;
    activityTimeline: string;
    yourCompleteActivityTimeline: string;
    totalToday: string;
    attendanceSession: string;
    positiveBehavior: string;
    behaviorIncident: string;
    noEventsFound: string;
    noActivityRecorded: string;
  };

  // Absences (Attendance Officer)
  absences: {
    title: string;
    controlCenter: string;
    absentToday: string;
    lateToday: string;
    firstPeriodAbsent: string;
    needsReview: string;
    dailyAbsences: string;
    firstPeriodLate: string;
    studentSearch: string;
    classView: string;
    auditLog: string;
    absencePolicy: string;
    urgentAttention: string;
    reviewNow: string;
    teacherScanStatus: string;
    attendanceByGrade: string;
    noScansToday: string;
    classesWithoutAttendance: string;
    noDataAvailable: string;
    manageTodayAbsences: string;
    reviewFirstPeriod: string;
    searchStudentRecord: string;
    reviewByClass: string;
    trackAllEdits: string;
    viewRules: string;
    studentsNeedReview: string;
    studentsNearLateLimit: string;
    allEvents: string;
  };

  // Greetings
  greeting: {
    morning: string;
    afternoon: string;
    evening: string;
  };

  // Stats
  stats: {
    attendanceRate: string;
    studentsMarked: string;
    classesToday: string;
    needsAttention: string;
    incidentsToday: string;
    pending: string;
    completed: string;
    onTrack: string;
    notMarked: string;
    takeAttendance: string;
    markNow: string;
    noClassesScheduled: string;
    noCurrentClass: string;
    upcomingClasses: string;
    recentActivity: string;
    noRecentActivity: string;
  };

  // Principal
  principal: {
    allStudents: string;
    liveView: string;
    teachers: string;
    schedule: string;
    totalStudents: string;
    activeExits: string;
    exitRequests: string;
    currentStatus: string;
    todayIncidents: string;
    todayStatus: string;
    schoolWide: string;
    quickAccess: string;
    students: string;
    active: string;
    completed: string;
    total: string;
    highRisk: string;
    resolved: string;
    principalDashboard: string;
    principalAccess: string;
    dayTemplates: string;
  };

  // Roles
  roles: {
    teacher: string;
    principal: string;
    attendanceOfficer: string;
    student: string;
  };

  // Student
  student: {
    active: string;
    inactive: string;
  };

  // Attendance
  attendance: {
    title: string;
    description: string;
    management: string;
    scanner: string;
    markAttendance: string;
    takeAttendance: string;
    present: string;
    absent: string;
    late: string;
    excused: string;
    totalStudents: string;
    presentCount: string;
    absentCount: string;
    lateCount: string;
    attendanceRate: string;
    scanQRCode: string;
    manualEntry: string;
    bulkImport: string;
    exportReport: string;
    todayAttendance: string;
    todaySchedule: string;
    todaySummary: string;
    viewHistory: string;
    session: string;
    period: string;
    class: string;
    grade: string;
    section: string;
    subject: string;
    time: string;
    status: string;
    completed: string;
    pending: string;
    upcoming: string;
    scan: string;
    later: string;
    now: string;
    students: string;
    classes: string;
    rate: string;
    needsAttendance: string;
    classesWithoutAttendance: string;
    totalPresentStudents: string;
    totalAbsentStudents: string;
    remainingClassesToday: string;
    quickOverview: string;
    noClassesToday: string;
    noScheduleFound: string;
  };

  // Behavior
  behavior: {
    title: string;
    newIncident: string;
    incidentType: string;
    positive: string;
    negative: string;
    neutral: string;
    severity: string;
    low: string;
    medium: string;
    high: string;
    critical: string;
    category: string;
    description: string;
    student: string;
    date: string;
    time: string;
    location: string;
    witnesses: string;
    action: string;
    resolution: string;
    pending: string;
    resolved: string;
    escalated: string;
    viewIncidents: string;
    filterByType: string;
    filterBySeverity: string;
    exportData: string;
  };

  // Exits
  exits: {
    title: string;
    newExit: string;
    exitType: string;
    regular: string;
    emergency: string;
    medical: string;
    destination: string;
    pickupPerson: string;
    relationship: string;
    contactNumber: string;
    reason: string;
    approvalStatus: string;
    approved: string;
    pending: string;
    rejected: string;
    exitTime: string;
    returnTime: string;
    expectedReturn: string;
    actualReturn: string;
    viewExits: string;
    approveExit: string;
    rejectExit: string;
    singleStudent: string;
    groupExit: string;
    oneStudentLeaving: string;
    multipleStudents: string;
    howManyStudents: string;
    selectStudents: string;
    tapStudent: string;
    chooseAllStudents: string;
    selected: string;
    whereTo: string;
    selectDestination: string;
    chooseDestinations: string;
    additionalDetails: string;
    addNotesOrReasons: string;
    reasonOrNotes: string;
    quickSuggestions: string;
    feelingUnwell: string;
    parentPickup: string;
    medicalAppointment: string;
    scheduledActivity: string;
    continueToReview: string;
    skipThisStep: string;
    reviewAndSubmit: string;
    checkEverything: string;
    submitExitRequest: string;
    addAdditionalInfo: string;
  };

  // Behavior wizard specific
  behaviorWizard: {
    rewardLevel: string;
    severityLevel: string;
    howManyStars: string;
    howSeriousIsThis: string;
    good: string;
    excellent: string;
    outstanding: string;
    positiveBehaviorRecognition: string;
    outstandingBehaviorPraise: string;
    exceptionalBehaviorHonor: string;
    higherStarsGreaterRecognition: string;
    higherLevelsMoreConsequences: string;
    private: string;
    shared: string;
    actionRequired: string;
    teacherOnlyMinorWarning: string;
    teachersAdminFollowup: string;
    immediateIntervention: string;
    teacherOnly: string;
    teachersAdmin: string;
    everyoneParent: string;
    addContext: string;
    optionalDetails: string;
    autoDetected: string;
    period: string;
    subject: string;
    room: string;
    time: string;
    additionalNotes: string;
    addAnyAdditionalContext: string;
    quickAdd: string;
    showedImprovement: string;
    helpedPeers: string;
    completedExcellently: string;
    showedInitiative: string;
    repeatedBehavior: string;
    refusedCompliance: string;
    disturbedClass: string;
    noHomework: string;
    selectStudent: string;
    tapStudentToContinue: string;
    searchByNameOrId: string;
    allGrades: string;
    allSections: string;
    grade: string;
    section: string;
    current: string;
    noStudentsFound: string;
    tryDifferentSearch: string;
    noStudentsAvailable: string;
    failedToLoadStudents: string;
    scanStudent: string;
    pointCameraAtQr: string;
    switchToListView: string;
    initializingCamera: string;
    cameraUnavailable: string;
    useListViewInstead: string;
    positiveBehavior: string;
    rewardStudentsWithStars: string;
    tagHomework: string;
    tagParticipation: string;
    tagHelpingOthers: string;
    negativeBehavior: string;
    documentViolations: string;
    tagDisruption: string;
    tagNoHomework: string;
    tagLateArrival: string;
  };

  // Teacher dashboard
  teacher: {
    youHaveClassesToday: string;
    studentsMarked: string;
    immediateReviewRequired: string;
    allStudentsMarked: string;
    loadingClassReview: string;
    errorLoadingSchedule: string;
    retryLoading: string;
  };

  // Scanner
  scanner: {
    loadingStudents: string;
    studentRoster: string;
    scanningMode: string;
    manualMode: string;
  };

  // Reports
  reports: {
    underDevelopment: string;
    checkBackSoon: string;
    analyticsAndInsights: string;
  };

  // History details
  historyDetails: {
    sessionNotFound: string;
    studentRoster: string;
    behaviorEvents: string;
    exitEvents: string;
    editHistory: string;
    attendanceRate: string;
    activityFrequency: string;
    exitLogs: string;
    behaviorFlags: string;
    trustVerifications: string;
    perWeek: string;
    aiInsight: string;
    recentClassroomLogs: string;
    viewFullHistory: string;
    moreEntries: string;
    exitRequestHistory: string;
    expectedReturn: string;
    totalExits: string;
    requiresReview: string;
    classRosterStatus: string;
    present: string;
    onTime: string;
    late: string;
    absent: string;
    unexcused: string;
    liveEventFeed: string;
    systemFlag: string;
    hallPass: string;
    eventContext: string;
    incidentDescription: string;
    administrativeResolution: string;
    assignedBy: string;
    office: string;
    officialNotes: string;
    recordedBy: string;
  };

  // Students
  students: {
    title: string;
    studentList: string;
    studentProfile: string;
    studentId: string;
    fullName: string;
    grade: string;
    class: string;
    section: string;
    dateOfBirth: string;
    gender: string;
    male: string;
    female: string;
    guardianName: string;
    guardianPhone: string;
    guardianEmail: string;
    address: string;
    enrollmentDate: string;
    status: string;
    active: string;
    inactive: string;
    suspended: string;
    graduated: string;
    addStudent: string;
    editStudent: string;
    viewProfile: string;
    searchStudent: string;
  };

  // History
  history: {
    title: string;
    attendanceHistory: string;
    behaviorHistory: string;
    exitHistory: string;
    dateRange: string;
    from: string;
    to: string;
    filterByStudent: string;
    filterByClass: string;
    filterByDate: string;
    viewDetails: string;
    exportHistory: string;
    noRecords: string;
    totalRecords: string;
  };

  // Settings
  settings: {
    title: string;
    profile: string;
    account: string;
    preferences: string;
    language: string;
    theme: string;
    notifications: string;
    security: string;
    privacy: string;
    changePassword: string;
    logout: string;
    saveChanges: string;
    discardChanges: string;
  };

  // Notifications
  notifications: {
    title: string;
    markAllRead: string;
    clearAll: string;
    noNotifications: string;
    newExitRequest: string;
    exitApproved: string;
    exitRejected: string;
    behaviorIncident: string;
    attendanceAlert: string;
    systemUpdate: string;
  };

  // Wizard
  wizard: {
    step: string;
    of: string;
    selectStudent: string;
    scanQR: string;
    enterDetails: string;
    review: string;
    complete: string;
    skipStep: string;
    goBack: string;
    continue: string;
    reviewAndSubmit: string;
    confirmDetails: string;
    student: string;
    behavior: string;
    notes: string;
    reward: string;
    addContext: string;
    optionalDetails: string;
    autoDetected: string;
    subject: string;
    period: string;
    time: string;
    room: string;
    additionalNotes: string;
    quickAdd: string;
    rewardLevel: string;
    howManyStars: string;
    good: string;
    excellent: string;
    outstanding: string;
    positiveBehaviorRecognition: string;
    outstandingBehaviorPraise: string;
    exceptionalBehaviorHonor: string;
    higherStarsGreaterRecognition: string;
    completedIn: string;
    assignStudents: string;
    dragStudentsToDestinations: string;
    dragStudentsHere: string;
    scanStudents: string;
    scanStudent: string;
    pointCameraAtQr: string;
    initializingCamera: string;
    cameraUnavailable: string;
    failedToLoadStudents: string;
    noStudentsFound: string;
    tryDifferentSearchTerm: string;
    noStudentsAvailable: string;
  };

  // Time
  time: {
    justNow: string;
    minutesAgo: string;
    hoursAgo: string;
    daysAgo: string;
    today: string;
    yesterday: string;
    thisWeek: string;
    thisMonth: string;
    lastMonth: string;
  };

  // Messages
  messages: {
    saveSuccess: string;
    saveError: string;
    deleteSuccess: string;
    deleteError: string;
    updateSuccess: string;
    updateError: string;
    loadError: string;
    noData: string;
    confirmDelete: string;
    unsavedChanges: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    common: {
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      cancel: 'Cancel',
      save: 'Save',
      delete: 'Delete',
      edit: 'Edit',
      view: 'View',
      search: 'Search',
      filter: 'Filter',
      export: 'Export',
      import: 'Import',
      refresh: 'Refresh',
      back: 'Back',
      next: 'Next',
      previous: 'Previous',
      submit: 'Submit',
      close: 'Close',
      confirm: 'Confirm',
      yes: 'Yes',
      no: 'No',
      all: 'All',
      none: 'None',
      select: 'Select',
      clear: 'Clear',
      apply: 'Apply',
      reset: 'Reset',
    },
    nav: {
      dashboard: 'Dashboard',
      attendance: 'Attendance',
      behavior: 'Behavior',
      exits: 'Exits',
      students: 'Students',
      history: 'History',
      settings: 'Settings',
      scanner: 'Scanner',
      findStudent: 'Find Student',
      principal: 'Principal',
      teacher: 'Teacher',
    },
    dashboard: {
      welcome: 'Welcome',
      overview: 'Overview',
      todayStats: "Today's Statistics",
      recentActivity: 'Recent Activity',
      quickActions: 'Quick Actions',
      currentClass: 'Current Class',
      inClass: 'In Class',
      noClass: 'No Class',
      viewAll: 'View All',
      reports: 'Reports',
      analytics: 'Analytics',
      needsAttention: 'Needs Attention',
      topPerformers: 'Top Performers',
      incidentBreakdown: 'Incident Breakdown',
      historyLogbook: 'History Logbook',
      searchEvents: 'Search events',
      latestIncidents: 'Latest 5 incidents',
      mostCommonBehaviors: 'Most common behaviors',
      excellentBehavior: 'Excellent behavior',
      studentsRequiringSupport: 'Students requiring support',
      goodBehavior: 'Good Behavior',
      badBehavior: 'Bad Behavior',
      pickBehavior: 'Pick Behavior',
      recordBehaviorIncident: 'Record Behavior Incident',
      documentStudentBehavior: 'Document student behavior for tracking and intervention',
      behaviorHistory: 'Behavior History',
      recentIncidentsAndPatterns: 'Recent incidents and patterns',
      recentIncidents: 'Recent Incidents',
      noRecentIncidents: 'No recent incidents',
      whatDidStudentDoWell: 'What did the student do well?',
      whatWasViolation: 'What was the violation?',
      noIncidentsFound: 'No incidents found',
      tryAdjustingFilters: 'Try adjusting your filters',
      incidentsCount: 'incidents',
      selectStudentToViewHistory: 'Select a student to view their behavior history and patterns',
      noStudentSelected: 'No Student Selected',
      activityTimeline: 'Activity Timeline',
      yourCompleteActivityTimeline: 'Your complete activity timeline',
      totalToday: 'Total Today',
      attendanceSession: 'Attendance Session',
      positiveBehavior: 'Positive Behavior',
      behaviorIncident: 'Behavior Incident',
      noEventsFound: 'No events found',
      noActivityRecorded: 'No activity recorded for today',
      allEvents: 'All Events',
    },
    absences: {
      title: 'Absences',
      controlCenter: 'Absence Control Center',
      absentToday: 'Absent Today',
      lateToday: 'Late Today',
      firstPeriodAbsent: 'First Period Absent',
      needsReview: 'Needs Review',
      dailyAbsences: 'Daily Absences',
      firstPeriodLate: 'First Period & Late',
      studentSearch: 'Student Search',
      classView: 'Class View',
      auditLog: 'Audit Log',
      absencePolicy: 'Absence Policy',
      urgentAttention: 'Needs Urgent Attention',
      reviewNow: 'Review Now',
      teacherScanStatus: 'Teacher Scan Status',
      attendanceByGrade: 'Attendance by Grade',
      noScansToday: 'No scans today',
      classesWithoutAttendance: 'classes without attendance',
      noDataAvailable: 'No data available',
      manageTodayAbsences: "Manage today's absences by class and period",
      reviewFirstPeriod: 'Review first period absences and late calculations',
      searchStudentRecord: "Search for a specific student's absence record",
      reviewByClass: 'Review absences by class and section',
      trackAllEdits: 'Track all edits to attendance records',
      viewRules: 'View late and absence rules',
      studentsNeedReview: 'students need attendance status review',
      studentsNearLateLimit: 'students near late limit (5 lates = 1 absence)',
    },
    greeting: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
    },
    stats: {
      attendanceRate: 'Attendance Rate',
      studentsMarked: 'Students Marked',
      classesToday: 'Classes Today',
      needsAttention: 'Needs Attention',
      incidentsToday: 'Incidents Today',
      pending: 'pending',
      completed: 'completed',
      onTrack: 'On track',
      notMarked: 'Not marked',
      takeAttendance: 'Take Attendance',
      markNow: 'Mark Now',
      noClassesScheduled: 'No Classes Today',
      noCurrentClass: 'No Current Class',
      upcomingClasses: 'Upcoming Classes',
      recentActivity: 'Recent Activity',
      noRecentActivity: 'No recent activity',
    },
    principal: {
      allStudents: 'All Students',
      liveView: 'Live View',
      teachers: 'Teachers',
      schedule: 'Schedule',
      totalStudents: 'Total Students',
      activeExits: 'Active Exits',
      exitRequests: 'Exit Requests',
      currentStatus: 'Current Status',
      todayIncidents: "Today's Incidents",
      todayStatus: "Today's Status",
      schoolWide: 'School-wide',
      quickAccess: 'Quick Access',
      students: 'students',
      active: 'active',
      completed: 'Completed',
      total: 'Total',
      highRisk: 'High Risk',
      resolved: 'Resolved',
      principalDashboard: 'Principal Dashboard',
      principalAccess: 'You have full access to all school data and reports',
      dayTemplates: 'Day Templates',
    },
    roles: {
      teacher: 'teacher',
      principal: 'Principal',
      attendanceOfficer: 'Attendance Officer',
      student: 'Student',
    },
    student: {
      active: 'Active',
      inactive: 'Inactive',
    },
    attendance: {
      title: 'Attendance',
      description: 'Track student attendance and manage daily class sessions efficiently',
      management: 'Attendance Management',
      scanner: 'Scanner',
      markAttendance: 'Mark Attendance',
      takeAttendance: 'Take Attendance',
      present: 'Present',
      absent: 'Absent',
      late: 'Late',
      excused: 'Excused',
      totalStudents: 'Total Students',
      presentCount: 'Present',
      absentCount: 'Absent',
      lateCount: 'Late',
      attendanceRate: 'Attendance Rate',
      scanQRCode: 'Scan QR Code',
      manualEntry: 'Manual Entry',
      bulkImport: 'Bulk Import',
      exportReport: 'Export Report',
      todayAttendance: "Today's Attendance",
      todaySchedule: "Today's Schedule",
      todaySummary: "Today's Summary",
      viewHistory: 'View History',
      session: 'Session',
      period: 'Period',
      class: 'Class',
      grade: 'Grade',
      section: 'Section',
      subject: 'Subject',
      time: 'Time',
      status: 'Status',
      completed: 'Completed',
      pending: 'Pending',
      upcoming: 'Upcoming',
      scan: 'Scan',
      later: 'Later',
      now: 'NOW',
      students: 'students',
      classes: 'Classes',
      rate: 'Rate',
      needsAttendance: 'Needs Attendance',
      classesWithoutAttendance: 'Classes without attendance',
      totalPresentStudents: 'Total present students',
      totalAbsentStudents: 'Total absent students',
      remainingClassesToday: 'Remaining classes today',
      quickOverview: 'Quick overview',
      noClassesToday: 'No classes today',
      noScheduleFound: 'No schedule found for today',
    },
    behavior: {
      title: 'Behavior',
      newIncident: 'New Incident',
      incidentType: 'Incident Type',
      positive: 'Positive',
      negative: 'Negative',
      neutral: 'Neutral',
      severity: 'Severity',
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      critical: 'Critical',
      category: 'Category',
      description: 'Description',
      student: 'Student',
      date: 'Date',
      time: 'Time',
      location: 'Location',
      witnesses: 'Witnesses',
      action: 'Action',
      resolution: 'Resolution',
      pending: 'Pending',
      resolved: 'Resolved',
      escalated: 'Escalated',
      viewIncidents: 'View Incidents',
      filterByType: 'Filter by Type',
      filterBySeverity: 'Filter by Severity',
      exportData: 'Export Data',
    },
    exits: {
      title: 'Exits',
      newExit: 'New Exit',
      exitType: 'Exit Type',
      regular: 'Regular',
      emergency: 'Emergency',
      medical: 'Medical',
      destination: 'Destination',
      pickupPerson: 'Pickup Person',
      relationship: 'Relationship',
      contactNumber: 'Contact Number',
      reason: 'Reason',
      approvalStatus: 'Approval Status',
      approved: 'Approved',
      pending: 'Pending',
      rejected: 'Rejected',
      exitTime: 'Exit Time',
      returnTime: 'Return Time',
      expectedReturn: 'Expected Return',
      actualReturn: 'Actual Return',
      viewExits: 'View Exits',
      approveExit: 'Approve Exit',
      rejectExit: 'Reject Exit',
      singleStudent: 'Single Student',
      groupExit: 'Group Exit',
      oneStudentLeaving: 'One student leaving',
      multipleStudents: 'Multiple students',
      howManyStudents: 'How many students?',
      selectStudents: 'Select Students',
      tapStudent: 'Tap a student',
      chooseAllStudents: 'Choose all students',
      selected: 'selected',
      whereTo: 'Where to?',
      selectDestination: 'Select destination',
      chooseDestinations: 'Choose destinations',
      additionalDetails: 'Additional Details',
      addNotesOrReasons: 'Add notes or reasons',
      reasonOrNotes: 'Reason or Notes',
      quickSuggestions: 'Quick Suggestions',
      feelingUnwell: 'Feeling unwell',
      parentPickup: 'Parent pickup',
      medicalAppointment: 'Medical appointment',
      scheduledActivity: 'Scheduled activity',
      continueToReview: 'Continue to Review',
      skipThisStep: 'Skip this step',
      reviewAndSubmit: 'Review & Submit',
      checkEverything: 'Check everything',
      submitExitRequest: 'Submit Exit Request',
      addAdditionalInfo: 'Add additional info',
    },
    behaviorWizard: {
      rewardLevel: 'Reward Level',
      severityLevel: 'Severity Level',
      howManyStars: 'How many stars?',
      howSeriousIsThis: 'How serious is this?',
      good: 'Good',
      excellent: 'Excellent',
      outstanding: 'Outstanding',
      positiveBehaviorRecognition: 'Positive behavior worth recognition',
      outstandingBehaviorPraise: 'Outstanding behavior deserving praise',
      exceptionalBehaviorHonor: 'Exceptional behavior deserving honor',
      higherStarsGreaterRecognition: 'Higher stars = Greater recognition',
      higherLevelsMoreConsequences: 'Higher levels = More visibility & consequences',
      private: 'Private',
      shared: 'Shared',
      actionRequired: 'Action Required',
      teacherOnlyMinorWarning: 'Teacher only - Minor warning',
      teachersAdminFollowup: 'Teachers & Admin - Follow-up required',
      immediateIntervention: 'Immediate intervention required',
      teacherOnly: 'المعلم فقط',
      teachersAdmin: 'المعلمون + الإدارة',
      everyoneParent: 'الجميع + ولي الأمر',
      addContext: 'Add Context',
      optionalDetails: 'Optional details about this incident',
      autoDetected: 'Auto-detected',
      period: 'Period',
      subject: 'Subject',
      room: 'Room',
      time: 'Time',
      additionalNotes: 'Additional Notes',
      addAnyAdditionalContext: 'Add any additional context...',
      quickAdd: 'Quick Add',
      showedImprovement: 'أظهر تحسناً ملحوظاً',
      helpedPeers: 'ساعد زملاءه',
      completedExcellently: 'أكمل العمل بتميز',
      showedInitiative: 'أظهر مبادرة',
      repeatedBehavior: 'تكرر السلوك',
      refusedCompliance: 'رفض الامتثال',
      disturbedClass: 'أزعج الفصل',
      noHomework: 'لم يحضر الواجب',
      selectStudent: 'Select Student',
      tapStudentToContinue: 'Tap a student to continue',
      searchByNameOrId: 'Search by name or ID...',
      allGrades: 'All Grades',
      allSections: 'All Sections',
      grade: 'Grade',
      section: 'Section',
      current: 'Current',
      noStudentsFound: 'No students found',
      tryDifferentSearch: 'Try a different search term',
      noStudentsAvailable: 'No students available',
      failedToLoadStudents: 'Failed to load students',
      scanStudent: 'Scan Student',
      pointCameraAtQr: 'Point camera at QR code',
      switchToListView: 'Switch to List View',
      initializingCamera: 'Initializing camera...',
      cameraUnavailable: 'Camera Unavailable',
      useListViewInstead: 'Use List View Instead',
      positiveBehavior: 'Positive Behavior',
      rewardStudentsWithStars: 'Reward students with stars',
      tagHomework: 'Homework',
      tagParticipation: 'Participation',
      tagHelpingOthers: 'Helping others',
      negativeBehavior: 'Negative Behavior',
      documentViolations: 'Document violations',
      tagDisruption: 'Disruption',
      tagNoHomework: 'No homework',
      tagLateArrival: 'Late arrival',
    },
    teacher: {
      youHaveClassesToday: 'You have {classes} classes today and {students} students marked',
      studentsMarked: 'Students Marked',
      immediateReviewRequired: 'Immediate review required',
      allStudentsMarked: 'All students marked',
      loadingClassReview: 'Loading class review...',
      errorLoadingSchedule: 'Error Loading Schedule',
      retryLoading: 'Retry Loading',
    },
    scanner: {
      loadingStudents: 'Loading students...',
      studentRoster: 'Student Roster',
      scanningMode: 'Scanning Mode',
      manualMode: 'Manual Mode',
    },
    reports: {
      underDevelopment: 'Under Development',
      checkBackSoon: 'The reports feature is currently being developed. Check back soon for analytics and insights.',
      analyticsAndInsights: 'Analytics and Insights',
    },
    historyDetails: {
      sessionNotFound: 'Session not found',
      studentRoster: 'Student Roster',
      behaviorEvents: 'Behavior Events',
      exitEvents: 'Exit Events',
      editHistory: 'Edit History',
      attendanceRate: 'Attendance Rate',
      activityFrequency: 'Activity Frequency',
      exitLogs: 'Exit Logs',
      behaviorFlags: 'Behavior Flags',
      trustVerifications: 'Trust Verifications',
      perWeek: '/ Week',
      aiInsight: 'AI Insight',
      recentClassroomLogs: 'Recent Classroom Logs',
      viewFullHistory: 'View Full History',
      moreEntries: 'more entries',
      exitRequestHistory: 'Exit Request History',
      expectedReturn: 'Expected Return',
      totalExits: 'TOTAL EXITS',
      requiresReview: 'Requires Review',
      classRosterStatus: 'Class Roster Status',
      present: 'Present',
      onTime: 'On-time',
      late: 'Late',
      absent: 'Absent',
      unexcused: 'Unexcused',
      liveEventFeed: 'Live Event Feed',
      systemFlag: 'SYSTEM FLAG',
      hallPass: 'HALL PASS',
      eventContext: 'Event Context',
      incidentDescription: 'INCIDENT DESCRIPTION',
      administrativeResolution: 'Administrative Resolution',
      assignedBy: 'ASSIGNED BY',
      office: 'Office',
      officialNotes: 'OFFICIAL NOTES',
      recordedBy: 'Recorded by',
    },
    students: {
      title: 'Students',
      studentList: 'Student List',
      studentProfile: 'Student Profile',
      studentId: 'Student ID',
      fullName: 'Full Name',
      grade: 'Grade',
      class: 'Class',
      section: 'Section',
      dateOfBirth: 'Date of Birth',
      gender: 'Gender',
      male: 'Male',
      female: 'Female',
      guardianName: 'Guardian Name',
      guardianPhone: 'Guardian Phone',
      guardianEmail: 'Guardian Email',
      address: 'Address',
      enrollmentDate: 'Enrollment Date',
      status: 'Status',
      active: 'Active',
      inactive: 'Inactive',
      suspended: 'Suspended',
      graduated: 'Graduated',
      addStudent: 'Add Student',
      editStudent: 'Edit Student',
      viewProfile: 'View Profile',
      searchStudent: 'Search Student',
    },
    history: {
      title: 'History',
      attendanceHistory: 'Attendance History',
      behaviorHistory: 'Behavior History',
      exitHistory: 'Exit History',
      dateRange: 'Date Range',
      from: 'From',
      to: 'To',
      filterByStudent: 'Filter by Student',
      filterByClass: 'Filter by Class',
      filterByDate: 'Filter by Date',
      viewDetails: 'View Details',
      exportHistory: 'Export History',
      noRecords: 'No Records Found',
      totalRecords: 'Total Records',
    },
    settings: {
      title: 'Settings',
      profile: 'Profile',
      account: 'Account',
      preferences: 'Preferences',
      language: 'Language',
      theme: 'Theme',
      notifications: 'Notifications',
      security: 'Security',
      privacy: 'Privacy',
      changePassword: 'Change Password',
      logout: 'Logout',
      saveChanges: 'Save Changes',
      discardChanges: 'Discard Changes',
    },
    notifications: {
      title: 'Notifications',
      markAllRead: 'Mark All as Read',
      clearAll: 'Clear All',
      noNotifications: 'No Notifications',
      newExitRequest: 'New exit request',
      exitApproved: 'Exit request approved',
      exitRejected: 'Exit request rejected',
      behaviorIncident: 'Behavior incident',
      attendanceAlert: 'Attendance alert',
      systemUpdate: 'System update',
    },
    wizard: {
      step: 'Step',
      of: 'of',
      selectStudent: 'Select Student',
      scanQR: 'Scan QR',
      enterDetails: 'Enter Details',
      review: 'Review',
      complete: 'Complete',
      skipStep: 'Skip Step',
      goBack: 'Go Back',
      continue: 'Continue',
      reviewAndSubmit: 'Review & Submit',
      confirmDetails: 'Confirm details before submitting',
      student: 'Student',
      behavior: 'Behavior',
      notes: 'Notes',
      reward: 'Reward',
      addContext: 'Add Context',
      optionalDetails: 'Optional details about this incident',
      autoDetected: 'Auto-Detected',
      subject: 'Subject',
      period: 'Period',
      time: 'Time',
      room: 'Room',
      additionalNotes: 'Additional Notes',
      quickAdd: 'Quick Add',
      rewardLevel: 'Reward Level',
      howManyStars: 'How many stars',
      good: 'Good',
      excellent: 'Excellent',
      outstanding: 'Outstanding',
      positiveBehaviorRecognition: 'Positive behavior worth recognition',
      outstandingBehaviorPraise: 'Outstanding behavior deserving praise',
      exceptionalBehaviorHonor: 'Exceptional behavior deserving honor',
      higherStarsGreaterRecognition: 'Higher stars = Greater recognition',
      completedIn: 'Completed in',
      assignStudents: 'Assign Students',
      dragStudentsToDestinations: 'Drag students to their destinations',
      dragStudentsHere: 'Drag students here',
      scanStudents: 'Scan Students',
      scanStudent: 'Scan Student',
      pointCameraAtQr: 'Point camera at QR code',
      initializingCamera: 'Initializing camera...',
      cameraUnavailable: 'Camera Unavailable',
      failedToLoadStudents: 'Failed to load students',
      noStudentsFound: 'No students found',
      tryDifferentSearchTerm: 'Try a different search term',
      noStudentsAvailable: 'No students available',
    },
    time: {
      justNow: 'Just now',
      minutesAgo: 'minutes ago',
      hoursAgo: 'hours ago',
      daysAgo: 'days ago',
      today: 'Today',
      yesterday: 'Yesterday',
      thisWeek: 'This Week',
      thisMonth: 'This Month',
      lastMonth: 'Last Month',
    },
    messages: {
      saveSuccess: 'Saved successfully',
      saveError: 'Failed to save',
      deleteSuccess: 'Deleted successfully',
      deleteError: 'Failed to delete',
      updateSuccess: 'Updated successfully',
      updateError: 'Failed to update',
      loadError: 'Failed to load data',
      noData: 'No data available',
      confirmDelete: 'Are you sure you want to delete this?',
      unsavedChanges: 'You have unsaved changes. Do you want to leave?',
    },
  },
  ar: {
    common: {
      loading: 'جاري التحميل...',
      error: 'خطأ',
      success: 'نجح',
      cancel: 'إلغاء',
      save: 'حفظ',
      delete: 'حذف',
      edit: 'تعديل',
      view: 'عرض',
      search: 'بحث',
      filter: 'تصفية',
      export: 'تصدير',
      import: 'استيراد',
      refresh: 'تحديث',
      back: 'رجوع',
      next: 'التالي',
      previous: 'السابق',
      submit: 'إرسال',
      close: 'إغلاق',
      confirm: 'تأكيد',
      yes: 'نعم',
      no: 'لا',
      all: 'الكل',
      none: 'لا شيء',
      select: 'اختر',
      clear: 'مسح',
      apply: 'تطبيق',
      reset: 'إعادة تعيين',
    },
    nav: {
      dashboard: 'لوحة التحكم',
      attendance: 'الحضور',
      behavior: 'السلوك',
      exits: 'الخروج',
      students: 'الطلاب',
      history: 'السجل',
      settings: 'الإعدادات',
      scanner: 'الماسح الضوئي',
      findStudent: 'البحث عن طالب',
      principal: 'المدير',
      teacher: 'المعلم',
    },
    dashboard: {
      welcome: 'مرحباً',
      overview: 'نظرة عامة',
      todayStats: 'إحصائيات اليوم',
      recentActivity: 'النشاط الأخير',
      quickActions: 'إجراءات سريعة',
      currentClass: 'الحصة الحالية',
      inClass: 'في حصة',
      noClass: 'لا توجد حصة',
      viewAll: 'عرض الكل',
      reports: 'التقارير',
      analytics: 'التحليلات',
      needsAttention: 'يحتاج انتباه',
      topPerformers: 'الأفضل أداءً',
      incidentBreakdown: 'تفصيل الحوادث',
      historyLogbook: 'سجل النشاطات',
      searchEvents: 'البحث في الأحداث',
      latestIncidents: 'آخر 5 حوادث',
      mostCommonBehaviors: 'السلوكيات الأكثر شيوعاً',
      excellentBehavior: 'سلوك ممتاز',
      studentsRequiringSupport: 'طلاب يحتاجون دعم',
      goodBehavior: 'سلوك جيد',
      badBehavior: 'سلوك سيء',
      pickBehavior: 'اختر السلوك',
      recordBehaviorIncident: 'تسجيل حادثة سلوكية',
      documentStudentBehavior: 'توثيق سلوك الطالب للمتابعة والتدخل',
      behaviorHistory: 'سجل السلوك',
      recentIncidentsAndPatterns: 'الحوادث الأخيرة والأنماط',
      recentIncidents: 'الحوادث الأخيرة',
      noRecentIncidents: 'لا توجد حوادث حديثة',
      whatDidStudentDoWell: 'ماذا فعل الطالب بشكل جيد؟',
      whatWasViolation: 'ما هو المخالفة؟',
      noIncidentsFound: 'لم يتم العثور على حوادث',
      tryAdjustingFilters: 'جرب تعديل الفلاتر',
      incidentsCount: 'حوادث',
      selectStudentToViewHistory: 'اختر طالباً لعرض سجل السلوك والأنماط',
      noStudentSelected: 'لم يتم اختيار طالب',
      activityTimeline: 'الجدول الزمني للنشاط',
      yourCompleteActivityTimeline: 'الجدول الزمني الكامل لنشاطك',
      totalToday: 'الإجمالي اليوم',
      attendanceSession: 'جلسة حضور',
      positiveBehavior: 'سلوك إيجابي',
      behaviorIncident: 'حادثة سلوكية',
      noEventsFound: 'لم يتم العثور على أحداث',
      noActivityRecorded: 'لم يتم تسجيل نشاط لليوم',
      allEvents: 'جميع الأحداث',
    },
    absences: {
      title: 'الغياب',
      controlCenter: 'مركز التحكم في الغياب',
      absentToday: 'غائب اليوم',
      lateToday: 'متأخر اليوم',
      firstPeriodAbsent: 'غياب الحصة الأولى',
      needsReview: 'يحتاج مراجعة',
      dailyAbsences: 'الغياب اليومي',
      firstPeriodLate: 'الحصة الأولى والتأخير',
      studentSearch: 'بحث عن طالب',
      classView: 'عرض حسب الفصل',
      auditLog: 'سجل التعديلات',
      absencePolicy: 'سياسة الغياب',
      urgentAttention: 'يحتاج انتباه عاجل',
      reviewNow: 'مراجعة الآن',
      teacherScanStatus: 'حالة تسجيل المعلمين',
      attendanceByGrade: 'معدل الحضور حسب الصف',
      noScansToday: 'لا توجد عمليات مسح اليوم',
      classesWithoutAttendance: 'فصل بدون حضور',
      noDataAvailable: 'لا توجد بيانات',
      manageTodayAbsences: 'إدارة غياب اليوم حسب الفصل والحصة',
      reviewFirstPeriod: 'مراجعة غياب الحصة الأولى وحساب التأخير',
      searchStudentRecord: 'البحث عن سجل غياب طالب معين',
      reviewByClass: 'مراجعة الغياب حسب الفصل والشعبة',
      trackAllEdits: 'تتبع جميع التعديلات على سجلات الحضور',
      viewRules: 'عرض قواعد التأخير والغياب',
      studentsNeedReview: 'طالب بحاجة لمراجعة حالة الحضور',
      studentsNearLateLimit: 'طالب قريب من حد التأخير (5 تأخيرات = 1 غياب)',
    },
    greeting: {
      morning: 'صباح الخير',
      afternoon: 'مساء الخير',
      evening: 'مساء الخير',
    },
    stats: {
      attendanceRate: 'نسبة الحضور',
      studentsMarked: 'الطلاب المسجلون',
      classesToday: 'الحصص اليوم',
      needsAttention: 'يحتاج انتباه',
      incidentsToday: 'الحوادث اليوم',
      pending: 'قيد الانتظار',
      completed: 'مكتمل',
      onTrack: 'على المسار الصحيح',
      notMarked: 'غير مسجل',
      takeAttendance: 'تسجيل الحضور',
      markNow: 'سجل الآن',
      noClassesScheduled: 'لا توجد حصص اليوم',
      noCurrentClass: 'لا توجد حصة حالية',
      upcomingClasses: 'الحصص القادمة',
      recentActivity: 'النشاط الأخير',
      noRecentActivity: 'لا يوجد نشاط حديث',
    },
    principal: {
      allStudents: 'جميع الطلاب',
      liveView: 'العرض المباشر',
      teachers: 'المعلمون',
      schedule: 'الجدول',
      totalStudents: 'إجمالي الطلاب',
      activeExits: 'الخروج النشط',
      exitRequests: 'طلبات الخروج',
      currentStatus: 'الحالة الحالية',
      todayIncidents: 'حوادث اليوم',
      todayStatus: 'حالة اليوم',
      schoolWide: 'على مستوى المدرسة',
      quickAccess: 'وصول سريع',
      students: 'طلاب',
      active: 'نشط',
      completed: 'مكتمل',
      total: 'الإجمالي',
      highRisk: 'عالي الخطورة',
      resolved: 'تم الحل',
      principalDashboard: 'لوحة تحكم المدير',
      principalAccess: 'لديك وصول كامل لجميع بيانات وتقارير المدرسة',
      dayTemplates: 'قوالب اليوم',
    },
    roles: {
      teacher: 'معلم',
      principal: 'مدير',
      attendanceOfficer: 'مسؤول الحضور',
      student: 'طالب',
    },
    student: {
      active: 'نشط',
      inactive: 'غير نشط',
    },
    attendance: {
      title: 'الحضور',
      description: 'متابعة حضور وغياب الطلاب وإدارة الحصص اليومية بسهولة',
      management: 'إدارة الحضور',
      scanner: 'الماسح الضوئي',
      markAttendance: 'تسجيل الحضور',
      takeAttendance: 'تسجيل الحضور',
      present: 'حاضر',
      absent: 'غائب',
      late: 'متأخر',
      excused: 'غياب بعذر',
      totalStudents: 'إجمالي الطلاب',
      presentCount: 'الحاضرون',
      absentCount: 'الغائبون',
      lateCount: 'المتأخرون',
      attendanceRate: 'نسبة الحضور',
      scanQRCode: 'مسح رمز QR',
      manualEntry: 'إدخال يدوي',
      bulkImport: 'استيراد جماعي',
      exportReport: 'تصدير التقرير',
      todayAttendance: 'حضور اليوم',
      todaySchedule: 'جدول اليوم',
      todaySummary: 'ملخص اليوم',
      viewHistory: 'عرض السجل',
      session: 'الجلسة',
      period: 'الحصة',
      class: 'الفصل',
      grade: 'الصف',
      section: 'الشعبة',
      subject: 'المادة',
      time: 'الوقت',
      status: 'الحالة',
      completed: 'مكتمل',
      pending: 'معلق',
      upcoming: 'قادمة',
      scan: 'مسح',
      later: 'لاحقاً',
      now: 'الآن',
      students: 'طالب',
      classes: 'الحصص',
      rate: 'النسبة',
      needsAttendance: 'بحاجة للحضور',
      classesWithoutAttendance: 'حصص لم يؤخذ حضورها',
      totalPresentStudents: 'إجمالي الطلاب الحاضرين',
      totalAbsentStudents: 'إجمالي الطلاب الغائبين',
      remainingClassesToday: 'حصص متبقية اليوم',
      quickOverview: 'نظرة عامة سريعة',
      noClassesToday: 'لا توجد حصص اليوم',
      noScheduleFound: 'لا يوجد جدول مسجل لهذا اليوم',
    },
    behavior: {
      title: 'السلوك',
      newIncident: 'حادثة جديدة',
      incidentType: 'نوع الحادثة',
      positive: 'إيجابي',
      negative: 'سلبي',
      neutral: 'محايد',
      severity: 'الخطورة',
      low: 'منخفض',
      medium: 'متوسط',
      high: 'عالي',
      critical: 'حرج',
      category: 'الفئة',
      description: 'الوصف',
      student: 'الطالب',
      date: 'التاريخ',
      time: 'الوقت',
      location: 'الموقع',
      witnesses: 'الشهود',
      action: 'الإجراء',
      resolution: 'الحل',
      pending: 'قيد الانتظار',
      resolved: 'تم الحل',
      escalated: 'تم التصعيد',
      viewIncidents: 'عرض الحوادث',
      filterByType: 'تصفية حسب النوع',
      filterBySeverity: 'تصفية حسب الخطورة',
      exportData: 'تصدير البيانات',
    },
    exits: {
      title: 'الخروج',
      newExit: 'خروج جديد',
      exitType: 'نوع الخروج',
      regular: 'عادي',
      emergency: 'طارئ',
      medical: 'طبي',
      destination: 'الوجهة',
      pickupPerson: 'الشخص المستلم',
      relationship: 'صلة القرابة',
      contactNumber: 'رقم الاتصال',
      reason: 'السبب',
      approvalStatus: 'حالة الموافقة',
      approved: 'موافق عليه',
      pending: 'قيد الانتظار',
      rejected: 'مرفوض',
      exitTime: 'وقت الخروج',
      returnTime: 'وقت العودة',
      expectedReturn: 'العودة المتوقعة',
      actualReturn: 'العودة الفعلية',
      viewExits: 'عرض الخروج',
      approveExit: 'الموافقة على الخروج',
      rejectExit: 'رفض الخروج',
      singleStudent: 'طالب واحد',
      groupExit: 'خروج جماعي',
      oneStudentLeaving: 'طالب واحد يغادر',
      multipleStudents: 'عدة طلاب',
      howManyStudents: 'كم عدد الطلاب؟',
      selectStudents: 'اختر الطلاب',
      tapStudent: 'اضغط على طالب',
      chooseAllStudents: 'اختر جميع الطلاب',
      selected: 'محدد',
      whereTo: 'إلى أين؟',
      selectDestination: 'اختر الوجهة',
      chooseDestinations: 'اختر الوجهات',
      additionalDetails: 'تفاصيل إضافية',
      addNotesOrReasons: 'أضف ملاحظات أو أسباب',
      reasonOrNotes: 'السبب أو الملاحظات',
      quickSuggestions: 'اقتراحات سريعة',
      feelingUnwell: 'يشعر بتوعك',
      parentPickup: 'استلام ولي الأمر',
      medicalAppointment: 'موعد طبي',
      scheduledActivity: 'نشاط مجدول',
      continueToReview: 'متابعة للمراجعة',
      skipThisStep: 'تخطي هذه الخطوة',
      reviewAndSubmit: 'مراجعة وإرسال',
      checkEverything: 'تحقق من كل شيء',
      submitExitRequest: 'إرسال طلب الخروج',
      addAdditionalInfo: 'أضف معلومات إضافية',
    },
    behaviorWizard: {
      rewardLevel: 'مستوى المكافأة',
      severityLevel: 'مستوى الخطورة',
      howManyStars: 'كم عدد النجوم؟',
      howSeriousIsThis: 'ما مدى خطورة هذا؟',
      good: 'جيد',
      excellent: 'ممتاز',
      outstanding: 'استثنائي',
      positiveBehaviorRecognition: 'سلوك إيجابي يستحق التقدير',
      outstandingBehaviorPraise: 'سلوك متميز يستحق الثناء',
      exceptionalBehaviorHonor: 'سلوك استثنائي يستحق التكريم',
      higherStarsGreaterRecognition: 'نجوم أكثر = تقدير أكبر',
      higherLevelsMoreConsequences: 'مستويات أعلى = رؤية وعواقب أكثر',
      private: 'خاص',
      shared: 'مشترك',
      actionRequired: 'يتطلب إجراء',
      teacherOnlyMinorWarning: 'المعلم فقط - تحذير بسيط',
      teachersAdminFollowup: 'المعلمون والإدارة - متابعة مطلوبة',
      immediateIntervention: 'تدخل فوري مطلوب',
      teacherOnly: 'المعلم فقط',
      teachersAdmin: 'المعلمون + الإدارة',
      everyoneParent: 'الجميع + ولي الأمر',
      addContext: 'أضف السياق',
      optionalDetails: 'تفاصيل اختيارية حول هذا الحادث',
      autoDetected: 'تم الكشف تلقائياً',
      period: 'الحصة',
      subject: 'المادة',
      room: 'الغرفة',
      time: 'الوقت',
      additionalNotes: 'ملاحظات إضافية',
      addAnyAdditionalContext: 'أضف أي سياق إضافي...',
      quickAdd: 'إضافة سريعة',
      showedImprovement: 'أظهر تحسناً ملحوظاً',
      helpedPeers: 'ساعد زملاءه',
      completedExcellently: 'أكمل العمل بتميز',
      showedInitiative: 'أظهر مبادرة',
      repeatedBehavior: 'تكرر السلوك',
      refusedCompliance: 'رفض الامتثال',
      disturbedClass: 'أزعج الفصل',
      noHomework: 'لم يحضر الواجب',
      selectStudent: 'اختر طالب',
      tapStudentToContinue: 'اضغط على طالب للمتابعة',
      searchByNameOrId: 'ابحث بالاسم أو الرقم...',
      allGrades: 'جميع الصفوف',
      allSections: 'جميع الشعب',
      grade: 'الصف',
      section: 'الشعبة',
      current: 'الحالي',
      noStudentsFound: 'لم يتم العثور على طلاب',
      tryDifferentSearch: 'جرب مصطلح بحث مختلف',
      noStudentsAvailable: 'لا يوجد طلاب متاحون',
      failedToLoadStudents: 'فشل تحميل الطلاب',
      scanStudent: 'مسح طالب',
      pointCameraAtQr: 'وجه الكاميرا إلى رمز QR',
      switchToListView: 'التبديل إلى عرض القائمة',
      initializingCamera: 'جاري تهيئة الكاميرا...',
      cameraUnavailable: 'الكاميرا غير متاحة',
      useListViewInstead: 'استخدم عرض القائمة بدلاً من ذلك',
      positiveBehavior: 'سلوك إيجابي',
      rewardStudentsWithStars: 'كافئ الطلاب بالنجوم',
      tagHomework: 'الواجبات',
      tagParticipation: 'المشاركة',
      tagHelpingOthers: 'مساعدة الآخرين',
      negativeBehavior: 'سلوك سلبي',
      documentViolations: 'توثيق المخالفات',
      tagDisruption: 'إزعاج',
      tagNoHomework: 'عدم إحضار الواجب',
      tagLateArrival: 'تأخر في الحضور',
    },
    teacher: {
      youHaveClassesToday: 'لديك {classes} حصص اليوم و {students} طالب مسجل',
      studentsMarked: 'الطلاب المسجلون',
      immediateReviewRequired: 'مراجعة فورية مطلوبة',
      allStudentsMarked: 'جميع الطلاب مسجلون',
      loadingClassReview: 'جاري تحميل مراجعة الفصل...',
      errorLoadingSchedule: 'خطأ في تحميل الجدول',
      retryLoading: 'إعادة المحاولة',
    },
    scanner: {
      loadingStudents: 'جاري تحميل الطلاب...',
      studentRoster: 'قائمة الطلاب',
      scanningMode: 'وضع المسح',
      manualMode: 'الوضع اليدوي',
    },
    reports: {
      underDevelopment: 'قيد التطوير',
      checkBackSoon: 'ميزة التقارير قيد التطوير حالياً. تحقق لاحقاً للحصول على التحليلات والرؤى.',
      analyticsAndInsights: 'التحليلات والرؤى',
    },
    historyDetails: {
      sessionNotFound: 'الجلسة غير موجودة',
      studentRoster: 'قائمة الطلاب',
      behaviorEvents: 'أحداث السلوك',
      exitEvents: 'أحداث الخروج',
      editHistory: 'سجل التعديلات',
      attendanceRate: 'نسبة الحضور',
      activityFrequency: 'تكرار النشاط',
      exitLogs: 'سجلات الخروج',
      behaviorFlags: 'علامات السلوك',
      trustVerifications: 'تحققات الثقة',
      perWeek: '/ أسبوع',
      aiInsight: 'رؤية الذكاء الاصطناعي',
      recentClassroomLogs: 'سجلات الفصل الأخيرة',
      viewFullHistory: 'عرض السجل الكامل',
      moreEntries: 'إدخالات إضافية',
      exitRequestHistory: 'سجل طلبات الخروج',
      expectedReturn: 'العودة المتوقعة',
      totalExits: 'إجمالي الخروج',
      requiresReview: 'يتطلب مراجعة',
      classRosterStatus: 'حالة قائمة الفصل',
      present: 'حاضر',
      onTime: 'في الوقت المحدد',
      late: 'متأخر',
      absent: 'غائب',
      unexcused: 'بدون عذر',
      liveEventFeed: 'تغذية الأحداث المباشرة',
      systemFlag: 'علامة النظام',
      hallPass: 'تصريح المرور',
      eventContext: 'سياق الحدث',
      incidentDescription: 'وصف الحادث',
      administrativeResolution: 'القرار الإداري',
      assignedBy: 'تم التعيين بواسطة',
      office: 'المكتب',
      officialNotes: 'ملاحظات رسمية',
      recordedBy: 'سجل بواسطة',
    },
    students: {
      title: 'الطلاب',
      studentList: 'قائمة الطلاب',
      studentProfile: 'ملف الطالب',
      studentId: 'رقم الطالب',
      fullName: 'الاسم الكامل',
      grade: 'الصف',
      class: 'الفصل',
      section: 'الشعبة',
      dateOfBirth: 'تاريخ الميلاد',
      gender: 'الجنس',
      male: 'ذكر',
      female: 'أنثى',
      guardianName: 'اسم ولي الأمر',
      guardianPhone: 'هاتف ولي الأمر',
      guardianEmail: 'بريد ولي الأمر',
      address: 'العنوان',
      enrollmentDate: 'تاريخ التسجيل',
      status: 'الحالة',
      active: 'نشط',
      inactive: 'غير نشط',
      suspended: 'موقوف',
      graduated: 'متخرج',
      addStudent: 'إضافة طالب',
      editStudent: 'تعديل طالب',
      viewProfile: 'عرض الملف',
      searchStudent: 'البحث عن طالب',
    },
    history: {
      title: 'السجل',
      attendanceHistory: 'سجل الحضور',
      behaviorHistory: 'سجل السلوك',
      exitHistory: 'سجل الخروج',
      dateRange: 'نطاق التاريخ',
      from: 'من',
      to: 'إلى',
      filterByStudent: 'تصفية حسب الطالب',
      filterByClass: 'تصفية حسب الفصل',
      filterByDate: 'تصفية حسب التاريخ',
      viewDetails: 'عرض التفاصيل',
      exportHistory: 'تصدير السجل',
      noRecords: 'لا توجد سجلات',
      totalRecords: 'إجمالي السجلات',
    },
    settings: {
      title: 'الإعدادات',
      profile: 'الملف الشخصي',
      account: 'الحساب',
      preferences: 'التفضيلات',
      language: 'اللغة',
      theme: 'المظهر',
      notifications: 'الإشعارات',
      security: 'الأمان',
      privacy: 'الخصوصية',
      changePassword: 'تغيير كلمة المرور',
      logout: 'تسجيل الخروج',
      saveChanges: 'حفظ التغييرات',
      discardChanges: 'تجاهل التغييرات',
    },
    notifications: {
      title: 'الإشعارات',
      markAllRead: 'تحديد الكل كمقروء',
      clearAll: 'مسح الكل',
      noNotifications: 'لا توجد إشعارات',
      newExitRequest: 'طلب خروج جديد',
      exitApproved: 'تمت الموافقة على الخروج',
      exitRejected: 'تم رفض الخروج',
      behaviorIncident: 'حادثة سلوكية',
      attendanceAlert: 'تنبيه حضور',
      systemUpdate: 'تحديث النظام',
    },
    wizard: {
      step: 'خطوة',
      of: 'من',
      selectStudent: 'اختر الطالب',
      scanQR: 'مسح رمز QR',
      enterDetails: 'أدخل التفاصيل',
      review: 'مراجعة',
      complete: 'إكمال',
      skipStep: 'تخطي الخطوة',
      goBack: 'رجوع',
      continue: 'متابعة',
      reviewAndSubmit: 'مراجعة وإرسال',
      confirmDetails: 'تأكيد التفاصيل قبل الإرسال',
      student: 'الطالب',
      behavior: 'السلوك',
      notes: 'ملاحظات',
      reward: 'مكافأة',
      addContext: 'إضافة سياق',
      optionalDetails: 'تفاصيل اختيارية حول هذه الحادثة',
      autoDetected: 'تم الكشف تلقائياً',
      subject: 'المادة',
      period: 'الحصة',
      time: 'الوقت',
      room: 'الغرفة',
      additionalNotes: 'ملاحظات إضافية',
      quickAdd: 'إضافة سريعة',
      rewardLevel: 'مستوى المكافأة',
      howManyStars: 'كم عدد النجوم',
      good: 'جيد',
      excellent: 'ممتاز',
      outstanding: 'استثنائي',
      positiveBehaviorRecognition: 'سلوك إيجابي يستحق التقدير',
      outstandingBehaviorPraise: 'سلوك متميز يستحق الثناء',
      exceptionalBehaviorHonor: 'سلوك استثنائي يستحق التكريم',
      higherStarsGreaterRecognition: 'نجوم أكثر = تقدير أكبر',
      completedIn: 'اكتمل في',
      assignStudents: 'تعيين الطلاب',
      dragStudentsToDestinations: 'اسحب الطلاب إلى وجهاتهم',
      dragStudentsHere: 'اسحب الطلاب هنا',
      scanStudents: 'مسح الطلاب',
      scanStudent: 'مسح طالب',
      pointCameraAtQr: 'وجه الكاميرا إلى رمز QR',
      initializingCamera: 'جاري تهيئة الكاميرا...',
      cameraUnavailable: 'الكاميرا غير متاحة',
      failedToLoadStudents: 'فشل تحميل الطلاب',
      noStudentsFound: 'لم يتم العثور على طلاب',
      tryDifferentSearchTerm: 'جرب مصطلح بحث مختلف',
      noStudentsAvailable: 'لا يوجد طلاب متاحون',
    },
    time: {
      justNow: 'الآن',
      minutesAgo: 'دقائق مضت',
      hoursAgo: 'ساعات مضت',
      daysAgo: 'أيام مضت',
      today: 'اليوم',
      yesterday: 'أمس',
      thisWeek: 'هذا الأسبوع',
      thisMonth: 'هذا الشهر',
      lastMonth: 'الشهر الماضي',
    },
    messages: {
      saveSuccess: 'تم الحفظ بنجاح',
      saveError: 'فشل الحفظ',
      deleteSuccess: 'تم الحذف بنجاح',
      deleteError: 'فشل الحذف',
      updateSuccess: 'تم التحديث بنجاح',
      updateError: 'فشل التحديث',
      loadError: 'فشل تحميل البيانات',
      noData: 'لا توجد بيانات متاحة',
      confirmDelete: 'هل أنت متأكد من حذف هذا؟',
      unsavedChanges: 'لديك تغييرات غير محفوظة. هل تريد المغادرة؟',
    },
  },
};
