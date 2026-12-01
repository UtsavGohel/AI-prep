// Session times. Change these and the whole app follows.
// Hours are 24-hour clock: 19 = 7 PM.
export const TIMES = {
  // 15-minute interview prep, weekday mornings.
  am: { label: 'Morning', start: [7, 30], end: [7, 45] },
  // The main block: theory, project step, catch-up or mock.
  main: {
    weekday: { label: 'Evening', start: [19, 0], end: [20, 30] },
    Sat: { label: 'Saturday', start: [10, 0], end: [14, 0] },
    Sun: { label: 'Sunday', start: [10, 0], end: [12, 30] },
  },
  // Weekly review, Sundays during the projects.
  review: { label: 'Sunday review', start: [18, 0], end: [19, 0] },
};

export const STORAGE_KEY = 'ai-switch-roadmap:done:v2';
