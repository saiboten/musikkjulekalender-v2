export function getToday() {
  const now = new Date();
  now.setUTCHours(6, 0, 0, 0);

  return now;
}
