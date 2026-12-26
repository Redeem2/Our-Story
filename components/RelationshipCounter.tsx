export function RelationshipCounter() {
  const start = new Date("2026-06-21T00:00:00");
  const now = new Date("2026-12-21T00:00:00");
  const days = Math.max(1, Math.round((now.getTime() - start.getTime()) / 86400000));
  return <div className="counter"><span><b>0</b><small>years</small></span><i>·</i><span><b>6</b><small>months</small></span><i>·</i><span><b>{days - 181}</b><small>days</small></span></div>;
}
