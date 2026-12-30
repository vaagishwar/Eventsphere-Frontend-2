export const categories = [
  ['Music', /music|concert|festival|band\b|\bdj\b|gig\b/i],
  ['Comedy', /comed|stand[ -]?up|improv|open mic/i],
  ['Sports', /sport|cricket|football|marathon|basketball|tournament|running|soccer|cycling/i],
  ['Workshops', /workshop|masterclass|class\b|training|hands.on/i],
  ['Conferences', /conferenc|summit|seminar|meetup|conclave|symposium|convention/i],
];

export const money = (value) =>
  value == null ? '—' : '₹' + Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const dateTime = (value) =>
  value
    ? new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : 'Date to be announced';
