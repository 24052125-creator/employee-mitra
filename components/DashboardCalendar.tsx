'use client';

import { Calendar, dateFnsLocalizer, Event as BigCalendarEvent } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import useSWR from 'swr';


const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface MyEvent extends BigCalendarEvent {
  _id: string;
  type: string;
  description?: string;
}

export default function DashboardCalendar() {
  const { data: events, error } = useSWR('/api/calendar/events', fetcher);

  const mappedEvents = events?.map((evt: any) => ({
    ...evt,
    start: new Date(evt.startDate),
    end: evt.endDate ? new Date(evt.endDate) : new Date(new Date(evt.startDate).getTime() + 60 * 60 * 1000), // Default 1 hour if no end
    title: evt.title,
    resource: evt,
  })) || [];

  const eventStyleGetter = (event: MyEvent) => {
    let backgroundColor = '#3B82F6'; // Blue-500
    let borderColor = '#2563EB'; // Blue-600
    
    if (event.type === 'leave') {
      backgroundColor = '#10B981'; // Emerald-500
      borderColor = '#059669'; // Emerald-600
    }
    if (event.type === 'event') {
      backgroundColor = '#6B7280'; // Gray-500
      borderColor = '#4B5563'; // Gray-600
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '8px',
        opacity: 0.9,
        color: 'white',
        border: `2px solid ${borderColor}`,
        display: 'block',
        padding: '4px 8px',
        fontSize: '13px',
        fontWeight: '600',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      },
    };
  };

  if (error) return <div className="text-red-500">Failed to load calendar events.</div>;
  if (!events) return <div className="text-gray-500">Loading calendar...</div>;

  return (
    <div className="h-full flex flex-col">
      {/* Gradient Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 rounded-t-lg shadow-md">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          📅 Your Schedule
        </h2>
        <p className="text-sm text-blue-100 mt-1">Stay on top of your events</p>
      </div>
      
      {/* Calendar Container */}
      <div className="flex-1 p-4 bg-white">
        <Calendar
          localizer={localizer}
          events={mappedEvents}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          eventPropGetter={eventStyleGetter}
          onSelectEvent={(event) => alert(`Event: ${event.title}\nDescription: ${event.description}\nType: ${event.type}\nTime: ${event.start?.toLocaleString()}`)}
        />
      </div>
    </div>
  );
}
