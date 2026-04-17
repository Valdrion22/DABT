/**
 * Mutations - Central Export
 * All server actions for write operations
 */

// Students
export {
  updateStudent,
  updateRiskScore,
  deactivateStudent,
} from './students';

// Behavior
export {
  updateIncidentStatus,
  applyDecision,
} from './behavior';
