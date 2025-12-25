// Blink SDK removed - please implement with your own database solution

// Onboarding configuration constants
export const ONBOARDING_CONFIG = {
  INITIAL_BATCH_LIMIT: 100,
  CONFIG_KEY: 'onboarding_phase_1',
};

export interface OnboardingStatus {
  isOnboarding: boolean;
  maxInstitutions: number;
  currentCount: number;
  remainingSlots: number;
  isLimitReached: boolean;
}

/**
 * Get the current onboarding status
 */
export async function getOnboardingStatus(): Promise<OnboardingStatus> {
  try {
    const { institutionAPI } = await import('./api-client');
    const response = await institutionAPI.getAll({}, { limit: 1, page: 1 });
    
    const maxInstitutions = ONBOARDING_CONFIG.INITIAL_BATCH_LIMIT;
    const currentCount = response.success && response.data ? response.data.meta.total : 0;
    const remainingSlots = Math.max(0, maxInstitutions - currentCount);
    const isLimitReached = currentCount >= maxInstitutions;
    
    return {
      isOnboarding: true,
      maxInstitutions,
      currentCount,
      remainingSlots,
      isLimitReached,
    };
  } catch (error) {
    console.error('Error getting onboarding status:', error);
    // Return safe defaults if database access fails
    return {
      isOnboarding: true,
      maxInstitutions: ONBOARDING_CONFIG.INITIAL_BATCH_LIMIT,
      currentCount: 0,
      remainingSlots: ONBOARDING_CONFIG.INITIAL_BATCH_LIMIT,
      isLimitReached: false,
    };
  }
}

/**
 * Check if we can add a new institution during onboarding
 */
export async function canAddInstitution(): Promise<boolean> {
  const status = await getOnboardingStatus();
  return !status.isLimitReached;
}

/**
 * Get onboarding progress message
 */
export function getOnboardingMessage(status: OnboardingStatus): string {
  if (status.isLimitReached) {
    return `Onboarding phase complete. ${status.currentCount}/${status.maxInstitutions} institutions onboarded.`;
  }
  return `Onboarding Phase 1: ${status.currentCount}/${status.maxInstitutions} institutions (${status.remainingSlots} slots remaining)`;
}
