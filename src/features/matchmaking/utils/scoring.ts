/**
 * Mirrors the server-side wait-time tolerance tiers in find_or_enqueue_match().
 */
export function getQueueStatusMessage(waitSeconds: number): string {
  if (waitSeconds < 15) {
    return 'Looking for strong interest & reciprocal skill matches...';
  }
  if (waitSeconds < 30) {
    return 'Expanding search to partial interest matches...';
  }
  return 'Expanding search to any available partner...';
}

/**
 * Formats matched_skills slugs (e.g., "english") for display chips (e.g., "English").
 */
export function formatMatchedSkills(skills: string[]): string[] {
  return skills.map((skill) =>
    skill
      .trim()
      .split(/\s+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  );
}