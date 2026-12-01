// Session times. Change these and the whole app follows.
// Hours are 24-hour clock: 19 = 7 PM.
export const SESSIONS = {
  am: { label: 'Morning', start: [7, 0], end: [9, 0] },
  pm: { label: 'Evening', start: [19, 0], end: [20, 0] },
};

// Optional: different times on weekends. Set to null to use SESSIONS every day.
// Example: { am: { label: 'Morning', start: [9, 0], end: [13, 0] } }
export const WEEKEND_SESSIONS = null;

export const STORAGE_KEY = 'ai-switch-roadmap:done:v1';
