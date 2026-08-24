/** Next route after completing a dispersal mission: 1→2→3→4→5→/report. */
export function nextMissionHref(missionId: string): string {
  const nextId = Number(missionId) + 1
  if (missionId === '5' || nextId > 5) return '/report'
  return `/mission/${nextId}`
}
