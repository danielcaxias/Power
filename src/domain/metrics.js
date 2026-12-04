export function workoutVolume(workout) {
  return (workout.exercises || []).reduce((total, exercise) => total +
    (exercise.sets || []).reduce((sum, set) => sum + (Number(set.reps) || 0) * (Number(set.loadKg) || 0), 0), 0);
}
export function averageSpeed(distanceKm, durationMin) {
  const distance = Number(distanceKm), duration = Number(durationMin);
  if (!Number.isFinite(distance) || !Number.isFinite(duration) || distance <= 0 || duration <= 0) return null;
  return distance / (duration / 60);
}
export function sumDuration(records, field = 'durationMin') {
  return records.reduce((sum, record) => sum + (Number(record[field]) || 0), 0);
}
export function filterByPeriod(records, days, now = new Date()) {
  if (days === 'all') return [...records];
  const cutoff = now.getTime() - Number(days) * 86400000;
  return records.filter(record => new Date(record.date).getTime() >= cutoff);
}
export function muscleVolume(workouts) {
  const totals = {};
  for (const workout of workouts) {
    for (const exercise of workout.exercises || []) {
      const muscle = exercise.muscle || 'Outros';
      totals[muscle] = (totals[muscle] || 0) + (exercise.sets || []).length;
    }
  }
  return totals;
}
