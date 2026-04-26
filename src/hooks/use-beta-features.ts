"use client";

import { useMemo } from "react";
import {
  BETA_FEATURES,
  isFeatureAvailable,
  getFeatureStatus,
  isRoleEnabled,
  getAvailableFeatures,
  getComingSoonFeatures,
  type UserRole,
  type Feature
} from "@/lib/config/beta-features";

interface UseBetaFeaturesProps {
  role: UserRole;
}

export function useBetaFeatures({ role }: UseBetaFeaturesProps) {
  const roleConfig = useMemo(() => BETA_FEATURES[role], [role]);
  
  const isEnabled = useMemo(() => isRoleEnabled(role), [role]);
  
  const availableFeatures = useMemo(
    () => getAvailableFeatures(role),
    [role]
  );
  
  const comingSoonFeatures = useMemo(
    () => getComingSoonFeatures(role),
    [role]
  );

  const checkFeature = (featureId: string): boolean => {
    return isFeatureAvailable(role, featureId);
  };

  const getFeature = (featureId: string): Feature | null => {
    return getFeatureStatus(role, featureId);
  };

  return {
    role,
    isEnabled,
    phase: roleConfig?.phase || 'disabled',
    availableFeatures,
    comingSoonFeatures,
    checkFeature,
    getFeature,
    allFeatures: roleConfig?.features || []
  };
}
