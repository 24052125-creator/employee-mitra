'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Plus, X } from 'lucide-react';
import useSWR, { mutate } from 'swr';

const fetcher = (url: string) => fetch(url).then(res => res.json());

interface MyEvent {
    id: string;
    title: string;
    type: 'meeting' | 'leave';
    startDate: string;
    endDate: string; // Added for multi-day support
    startTime: string;
    endTime: string;
    participants?: string;
}

export default function Calendar() {
  const { data: eventsData, error: fetchError, isLoading } = useSWR('/api/calendar/events', fetcher);
  
  // Transform backend events once for the UI
  const events: MyEvent[] = eventsData ? eventsData.map((evt: any) => {
    const start = new Date(evt.startDate);
    const end = new Date(evt.endDate);
    return {
        id: evt._id,
        title: evt.title,
        type: evt.type as 'meeting' | 'leave',
        startDate: evt.startDate.split('T')[0],
        endDate: evt.endDate.split('T')[0],
        startTime: start.toTimeString().slice(0, 5),
        endTime: end.toTimeString().slice(0, 5),
        participants: evt.participants?.join(', ') || evt.description || '',
    };
  }) : [];

  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<MyEvent | null>(null);
  const [newEvent, setNewEvent] = useState<Omit<MyEvent, 'id'>>({
    title: '',
    type: 'meeting',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    participants: '',
  });

  // Calendar Logic
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];

    // Padding for start of month
    for (let i = 0; i < firstDay.getDay(); i++) {
        days.push(null);
    }
    
    // Actual days
    for (let i = 1; i <= lastDay.getDate(); i++) {
        days.push(new Date(year, month, i));
    }

    return days;
  };

  const days = getDaysInMonth(currentDate);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  const getEventsForDay = (date: Date) => {
      return events.filter((e) => {
          const start = new Date(e.startDate);
          const end = new Date(e.endDate);
          const current = new Date(date);
          
          // Reset times for date comparison
          start.setHours(0,0,0,0);
          end.setHours(0,0,0,0);
          current.setHours(0,0,0,0);

          return current >= start && current <= end;
      });
  };

  const getEventColorStyles = (evt: MyEvent) => {
    if (evt.type === 'leave') return 'bg-orange-100 text-orange-700 border-orange-200';
    return 'bg-blue-100 text-blue-700 border-blue-200';
  };

  const getEventDotColor = (evt: MyEvent) => {
    if (evt.type === 'leave') return 'bg-orange-500';
    return 'bg-blue-500';
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
        // Combine date and time for backend
        const startISO = new Date(`${newEvent.startDate}T${newEvent.startTime}`).toISOString();
        const endISO = new Date(`${newEvent.endDate}T${newEvent.endTime}`).toISOString();

        const response = await fetch('/api/calendar/events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: newEvent.title,
                type: newEvent.type,
                startDate: startISO,
                endDate: endISO,
                participants: newEvent.participants ? newEvent.participants.split(',').map(p => p.trim()) : [],
                description: `Created manually from calendar`,
                status: newEvent.type === 'leave' ? 'pending' : 'scheduled'
            })
        });

        if (!response.ok) throw new Error('Failed to save event');

        // Refresh data
        mutate('/api/calendar/events');
        setIsModalOpen(false);
        setNewEvent({
            title: '',
            type: 'meeting',
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0],
            startTime: '09:00',
            endTime: '10:00',
            participants: '',
        });
    } catch (err) {
        console.error("Save error:", err);
        alert("Failed to save event. Please try again.");
    } finally {
        setIsSaving(false);
    }
  };

  return (
    <div className="relative h-full flex flex-col overflow-hidden">
        {/* Header - Compact Padding */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 text-white flex flex-col sm:flex-row justify-between items-center shrink-0 gap-3">
          <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <CalendarIcon className="w-5 h-5" /> 
              </div>
              <div>
                <h2 className="text-lg font-bold">
                    {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </h2>
                <p className="text-blue-200 text-[10px] hidden sm:block">Team Schedule Tracker</p>
              </div>
          </div>
          
          <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-1.5 bg-white text-blue-600 px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-blue-50 transition-colors shadow-sm"
              >
                  <Plus className="w-4 h-4" />
                  New Event
              </button>
              <div className="flex items-center bg-white/10 rounded-lg p-1">
                  <button onClick={prevMonth} className="p-1 hover:bg-white/20 rounded-md transition-colors">
                      <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button onClick={() => setCurrentDate(new Date())} className="px-2 py-1 hover:bg-white/20 rounded-md text-xs font-medium transition-colors border-x border-white/10">
                      Today
                  </button>
                  <button onClick={nextMonth} className="p-1 hover:bg-white/20 rounded-md transition-colors">
                      <ChevronRight className="w-4 h-4" />
                  </button>
              </div>
          </div>
        </div>

        {/* Calendar Grid - Status Indicators */}
        <div className="flex-1 p-4 overflow-y-auto bg-gray-50/30 relative">
            {isLoading && (
              <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            )}
            
            {fetchError && (
              <div className="p-4 bg-red-50 text-red-600 text-xs text-center border-b">
                ⚠️ Failed to load your schedule. Please refresh the page.
              </div>
            )}

            <div className="grid grid-cols-7 gap-2 mb-2 text-center">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                    <div key={day} className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{day}</div>
                ))}
            </div>
            
            <div className="grid grid-cols-7 gap-2 auto-rows-fr">
                {days.map((date, index) => {
                    if (!date) return <div key={`empty-${index}`} className="p-1"></div>;
                    
                    const dayEvents = getEventsForDay(date);
                    const today = isToday(date);
                    
                    return (
                        <div key={date.toISOString()} className={`min-h-[85px] p-1.5 rounded-xl border transition-all duration-200 group relative flex flex-col
                            ${today ? 'bg-blue-50/50 border-blue-200 shadow-sm' : 'bg-white border-gray-100 hover:border-gray-300 hover:shadow-sm'}
                        `}>
                            <div className={`text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full mb-1 shrink-0
                                ${today ? 'bg-blue-600 text-white' : 'text-gray-500 group-hover:bg-gray-100'}
                            `}>
                                {date.getDate()}
                            </div>
                            
                            <div className="flex-1 space-y-1 overflow-y-auto no-scrollbar max-h-[55px]">
                                {dayEvents.map((evt) => (
                                    <div key={evt.id} 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedEvent(evt);
                                        }}
                                        className={`text-[9px] px-1 py-0.5 rounded truncate font-semibold flex items-center gap-1 cursor-pointer hover:opacity-80 border ${getEventColorStyles(evt)}`}
                                        title={`${evt.title} (${evt.startTime} - ${evt.endTime})`}
                                    >
                                        <div className={`w-1 h-1 rounded-full flex-shrink-0 ${getEventDotColor(evt)}`}></div>
                                        {evt.title}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>


      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-gray-50 border-b px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">Create New Event</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleAddEvent} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Event Type</label>
                <select 
                  className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 py-2 px-3 text-sm text-gray-900 bg-white border"
                  value={newEvent.type}
                  onChange={e => setNewEvent({...newEvent, type: e.target.value as 'meeting' | 'leave'})}
                >
                  <option value="meeting">Meeting</option>
                  <option value="leave">Leave</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., Weekly Sync"
                  className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 py-2 px-3 text-sm text-gray-900 border"
                  value={newEvent.title}
                  onChange={e => setNewEvent({...newEvent, title: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Start Date</label>
                  <input 
                    type="date" 
                    required
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 py-2 px-3 text-sm text-gray-900 border"
                    value={newEvent.startDate}
                    onChange={e => {
                      const newStart = e.target.value;
                      setNewEvent(prev => ({
                        ...prev, 
                        startDate: newStart,
                        // If end date is before new start date, update it
                        endDate: prev.endDate < newStart ? newStart : prev.endDate
                      }));
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">End Date</label>
                  <input 
                    type="date" 
                    required
                    min={newEvent.startDate}
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 py-2 px-3 text-sm text-gray-900 border"
                    value={newEvent.endDate}
                    onChange={e => setNewEvent({...newEvent, endDate: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Start Time</label>
                  <input 
                    type="time" 
                    required
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 py-2 px-3 text-sm text-gray-900 border"
                    value={newEvent.startTime}
                    onChange={e => setNewEvent({...newEvent, startTime: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">End Time</label>
                  <input 
                    type="time" 
                    required
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 py-2 px-3 text-sm text-gray-900 border"
                    value={newEvent.endTime}
                    onChange={e => setNewEvent({...newEvent, endTime: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Participants (Optional)</label>
                <input 
                  type="text" 
                  placeholder="e.g., Team A, John Doe"
                  className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 py-2 px-3 text-sm text-gray-900 border"
                  value={newEvent.participants}
                  onChange={e => setNewEvent({...newEvent, participants: e.target.value})}
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold shadow-md transition-shadow disabled:opacity-50"
                >
                  {isSaving ? 'Creating...' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Event Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className={`px-6 py-4 flex justify-between items-center text-white ${selectedEvent.type === 'leave' ? 'bg-orange-600' : 'bg-blue-600'}`}>
              <h3 className="text-xl font-bold uppercase tracking-tight">{selectedEvent.type} Details</h3>
              <button onClick={() => setSelectedEvent(null)} className="hover:bg-white/20 p-1 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h4 className="text-2xl font-black text-gray-900 leading-tight">{selectedEvent.title}</h4>
                <div className="mt-2 flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${selectedEvent.type === 'leave' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                    {selectedEvent.type}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div className="flex items-start gap-3">
                  <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                    <CalendarIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Schedule</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {new Date(selectedEvent.startDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                      {selectedEvent.startDate !== selectedEvent.endDate && ` - ${new Date(selectedEvent.endDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Time</p>
                    <p className="text-sm font-semibold text-gray-700">{selectedEvent.startTime} - {selectedEvent.endTime}</p>
                  </div>
                </div>

                {selectedEvent.participants && (
                  <div className="flex items-start gap-3">
                    <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
                      <Plus className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase">Participants</p>
                      <p className="text-sm font-semibold text-gray-700">{selectedEvent.participants}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button 
                  onClick={() => setSelectedEvent(null)}
                  className={`w-full py-3 rounded-xl font-bold shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] ${selectedEvent.type === 'leave' ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-orange-200' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200'}`}
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
