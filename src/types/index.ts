export interface CalendarEvent {
  _id: string;
  title: string;
  date: string;
  startTime?: string;
  endTime?: string;
  description?: string;
  color: string;
}

export interface EventFormData {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  description: string;
  color: string;
}
