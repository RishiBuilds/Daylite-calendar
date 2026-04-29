export const EVENTS_BY_MONTH = `*[_type == "event" && date >= $startDate && date <= $endDate] | order(date asc, startTime asc) {
  _id,
  title,
  date,
  startTime,
  endTime,
  description,
  color
}`;

export const UPCOMING_EVENTS = `*[_type == "event" && date >= $today] | order(date asc, startTime asc) [0...15] {
  _id,
  title,
  date,
  startTime,
  endTime,
  description,
  color
}`;

export const EVENT_BY_ID = `*[_type == "event" && _id == $id][0] {
  _id,
  title,
  date,
  startTime,
  endTime,
  description,
  color
}`;
