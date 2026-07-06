import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { rooms } from '../lib/api';
import type { Room, TimeSlot } from '../types/api';
import Calendar from '../components/Calendar';
import TimeSlotGrid from '../components/TimeSlotGrid';
import BookingModal from '../components/BookingModal';
import Button from '../components/ui/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import { useAuth } from '../contexts/AuthContext';

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<number | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<{ roomId: string; timeSlot: TimeSlot } | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('book');

  const { data: roomsData, isLoading, refetch: refetchRooms } = useQuery({
    queryKey: ['rooms'],
    queryFn: () => rooms.getAll(),
    staleTime: 5000,
    gcTime: 300000,
    refetchInterval: 10000,
  });

  const filteredRooms = roomsData?.filter((room: Room) => {
    if (!selectedDate) return true;
    const roomDate = new Date(room.date);
    return roomDate.toDateString() === selectedDate.toDateString();
  }) || [];

  const handleTimeSlotSelect = (roomId: string, timeSlot: TimeSlot) => {
    const room = filteredRooms.find((r: Room) => r.id === roomId);
    if (!room) return;

    // APPROVED slots are fully booked - no action allowed
    if (room.status === 'APPROVED') {
      toast('This slot is fully booked. Please select another time slot.', {
        icon: 'ℹ️',
      });
      return;
    }

    // ACTIVE and PENDING slots can be booked (join queue)
    setSelectedTimeSlot({ roomId, timeSlot });
    setBookingModalOpen(true);
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedRoom(null);
    setSelectedTimeSlot(null);
  };

  const handleRoomSelect = (roomNumber: number) => {
    setSelectedRoom(roomNumber);
    setSelectedTimeSlot(null);
  };

  return (
    <div className="min-h-screen bg-primary-50">
      {/* Header */}
      <header className="bg-primary-100 shadow-sm" role="banner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-xl font-semibold text-secondary-100">PAF-IAST Library</h1>
              <p className="text-sm text-secondary-100/70">Study Room Booking System</p>
            </div>
            <div className="flex items-center gap-4">
              {user && (
                <>
                  <div className="text-right">
                    <p className="text-sm font-medium text-secondary-100" aria-label="Student registration number">{user.registrationNo}</p>
                    <p className="text-xs text-secondary-100/70" aria-label="Student semester">{user.semester}</p>
                  </div>
                  <Button variant="secondary" onClick={logout} aria-label="Logout from the system">
                    Logout
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" role="main">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex justify-between items-center mb-6">
            <TabsList className="grid w-auto grid-cols-1" role="tablist" aria-label="Student dashboard sections">
              <TabsTrigger value="book" role="tab" aria-controls="book-content" id="book-tab">Book Room</TabsTrigger>
            </TabsList>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => refetchRooms()}
              isLoading={isLoading}
              aria-label="Refresh rooms data"
            >
              🔄 Refresh
            </Button>
          </div>

          <TabsContent value="book" id="book-content" aria-labelledby="book-tab" role="tabpanel">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Calendar Section */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-secondary-100 mb-4">Select Date</h2>
                  <Calendar
                    selectedDate={selectedDate}
                    onDateSelect={handleDateSelect}
                  />
                  {selectedDate && (
                    <div className="mt-4 p-4 bg-primary-100 rounded-lg" aria-live="polite">
                      <p className="text-sm text-secondary-100/70">Selected Date:</p>
                      <p className="font-medium text-secondary-100">{selectedDate.toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Room Selection and Time Slots */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-semibold text-secondary-100">Book a Study Room</h2>
                    {selectedDate && (
                      <p className="text-sm text-secondary-100/70" aria-live="polite">
                        {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                      </p>
                    )}
                  </div>

                  {!selectedDate ? (
                    <div className="text-center py-12" role="status" aria-live="polite">
                      <p className="text-secondary-100/70">Please select a date to view available rooms</p>
                    </div>
                  ) : isLoading ? (
                    <div className="text-center py-12" role="status" aria-live="polite">
                      <p className="text-secondary-100/70">Loading available rooms...</p>
                    </div>
                  ) : (
                    <TimeSlotGrid
                      rooms={filteredRooms}
                      selectedRoom={selectedRoom}
                      onRoomSelect={handleRoomSelect}
                      selectedTimeSlot={selectedTimeSlot || undefined}
                      onTimeSlotSelect={handleTimeSlotSelect}
                      role="student"
                    />
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Booking Modal */}
      {selectedTimeSlot && (
        <BookingModal
          isOpen={bookingModalOpen}
          onClose={() => setBookingModalOpen(false)}
          room={filteredRooms.find((r: Room) => r.id === selectedTimeSlot.roomId)!}
          timeSlot={selectedTimeSlot.timeSlot}
          date={selectedDate!}
        />
      )}
    </div>
  );
};

export default StudentDashboard;
