import { TIME_SLOTS } from '../types/api';
import type { Room, TimeSlot } from '../types/api';
import { Card, CardContent } from './ui/Card';
import Button from './ui/Button';
import { clsx } from 'clsx';
import { convertTo12Hour } from '../utils/timeFormat';

interface TimeSlotGridProps {
  rooms: Room[];
  selectedRoom: number | null;
  onRoomSelect?: (roomNumber: number) => void;
  selectedTimeSlot?: { roomId: string; timeSlot: TimeSlot };
  onTimeSlotSelect?: (roomId: string, timeSlot: TimeSlot) => void;
  role?: 'student' | 'admin';
  onQueueView?: (roomId: string, timeSlot: TimeSlot) => void;
}

const TimeSlotGrid = ({
  rooms,
  selectedRoom,
  onRoomSelect,
  selectedTimeSlot,
  onTimeSlotSelect,
  role = 'student',
  onQueueView,
}: TimeSlotGridProps) => {
  const getStatusColor = (status: Room['status']) => {
    switch (status) {
      case 'ACTIVE':
        return 'slot-active';
      case 'PENDING':
        return 'slot-pending';
      case 'APPROVED':
        return 'slot-approved';
      default:
        return 'slot-expired';
    }
  };

  const getStatusText = (room: Room) => {
    if (room.status === 'ACTIVE') {
      return 'AVAILABLE';
    } else if (room.status === 'PENDING') {
      const queueCount = room.queueCount || 0;
      const queueDisplay = Math.max(0, queueCount - 1);
      return `Queue: ${queueDisplay}/5`;
    } else if (room.status === 'APPROVED') {
      return 'FULL';
    }
    return 'EXPIRED';
  };

  const handleSlotClick = (room: Room) => {
    // Students can't click on APPROVED slots
    if (role === 'student' && room.status === 'APPROVED') {
      return;
    }

    if (role === 'student') {
      onTimeSlotSelect?.(room.id, room.timeSlot as TimeSlot);
    } else if (role === 'admin') {
      // Admin can click on all slots: ACTIVE, PENDING, and APPROVED (FULL)
      onQueueView?.(room.id, room.timeSlot as TimeSlot);
    }
  };

  const getSlotsByTime = () => {
    const selectedRoomData = rooms.filter(r => r.roomNumber === selectedRoom);
    const slots: { [key in TimeSlot]?: Room } = {};

    TIME_SLOTS.forEach(slot => {
      const room = selectedRoomData.find(r => r.timeSlot === slot);
      if (room) {
        slots[slot] = room;
      }
    });

    return slots;
  };

  const slots = selectedRoom ? getSlotsByTime() : {};

  return (
    <div className="space-y-4" role="region" aria-label="Time slot selection">
      {onRoomSelect && (
        <div className="flex gap-4" role="radiogroup" aria-label="Select room number">
          <Button
            variant={selectedRoom === 1 ? 'primary' : 'secondary'}
            onClick={() => onRoomSelect(1)}
            className="flex-1"
            role="radio"
            aria-checked={selectedRoom === 1}
            aria-label="Select Room 1"
          >
            Room 1
          </Button>
          <Button
            variant={selectedRoom === 2 ? 'primary' : 'secondary'}
            onClick={() => onRoomSelect(2)}
            className="flex-1"
            role="radio"
            aria-checked={selectedRoom === 2}
            aria-label="Select Room 2"
          >
            Room 2
          </Button>
        </div>
      )}

      {selectedRoom && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" role="grid" aria-label="Available time slots">
          {TIME_SLOTS.map((timeSlot) => {
            const room = slots[timeSlot];

            if (!room) {
              return (
                <div key={timeSlot} className="h-32 rounded-lg border border-dashed border-secondary-100/20 flex items-center justify-center" role="gridcell" aria-label="No slot available">
                  <span className="text-sm text-secondary-100/50">No slot</span>
                </div>
              );
            }

            const statusClass = getStatusColor(room.status);
            const statusText = getStatusText(room);
            const isClickable = role === 'student' ? room.status !== 'APPROVED' : room.status !== 'APPROVED';
            const isSelected = selectedTimeSlot?.roomId === room.id && selectedTimeSlot?.timeSlot === timeSlot;

            const cardLabel = `Time slot ${timeSlot}, ${statusText}${isSelected ? ', selected' : ''}${isClickable ? ', clickable' : ', not available'}`;

            return (
              <Card
                key={`${room.id}-${timeSlot}`}
                className={clsx(
                  'cursor-pointer transition-all hover:shadow-md',
                  statusClass,
                  isSelected && 'ring-2 ring-secondary-100',
                  !isClickable && 'cursor-not-allowed opacity-80'
                )}
                onClick={() => handleSlotClick(room)}
                role="button"
                aria-label={cardLabel}
                tabIndex={isClickable ? 0 : -1}
                onKeyDown={(e) => {
                  if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    handleSlotClick(room);
                  }
                }}
              >
                <CardContent className="p-4 h-32 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{convertTo12Hour(timeSlot)}</span>
                  </div>

                  <div className="text-center">
                    <div className="font-medium">{statusText}</div>
                    {(room.status === 'PENDING' || room.status === 'APPROVED') && (
                      <div className="text-xs mt-1 opacity-70">
                        {role === 'student' ? (
                          // Student view: Only show queue count
                          <div>
                            {room.status === 'PENDING' && (
                              <span>Queue: {Math.max(0, (room.queueCount || 0) - 1)}/5</span>
                            )}
                            {room.status === 'APPROVED' && (
                              <span>Full</span>
                            )}
                          </div>
                        ) : (
                          // Admin view: Show booking details
                          room.bookings && room.bookings.length > 0 ? (
                            <>
                              {room.bookings.slice(0, 2).map((booking) => (
                                <div key={booking.id}>
                                  {booking.student?.registrationNo || booking.registrationNo}
                                </div>
                              ))}
                              {room.bookings.length > 2 && (
                                <div className="text-xs">
                                  +{room.bookings.length - 2} more
                                </div>
                              )}
                            </>
                          ) : (
                            <div className="text-xs opacity-50">No bookings</div>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TimeSlotGrid;
