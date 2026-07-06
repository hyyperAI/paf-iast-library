import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { rooms, queue, admin } from '../lib/api';
import type { Room, TimeSlot, Booking } from '../types/api';
import type { ApiError } from '../types/common';
import Calendar from '../components/Calendar';
import TimeSlotGrid from '../components/TimeSlotGrid';
import Button from '../components/ui/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/Dialog';
import { useAuth } from '../contexts/AuthContext';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [activeTab, setActiveTab] = useState('room1');
  const [queueModalOpen, setQueueModalOpen] = useState(false);
  const [selectedQueueSlot, setSelectedQueueSlot] = useState<{ roomId: string; timeSlot: TimeSlot } | null>(null);
  const [isReadOnlyMode, setIsReadOnlyMode] = useState(false);

  const { data: roomsData, isLoading, refetch: refetchRooms } = useQuery({
    queryKey: ['rooms'],
    queryFn: () => rooms.getAll(),
    staleTime: 5000,
    gcTime: 300000,
    refetchInterval: 10000,
  });

  const { data: queueData, refetch: refetchQueue } = useQuery({
    queryKey: ['queue', selectedQueueSlot?.roomId, selectedQueueSlot?.timeSlot, selectedDate],
    queryFn: () => {
      if (!selectedQueueSlot || !selectedDate) return null;
      const dateStr = selectedDate.toISOString().split('T')[0];
      return queue.getStatus(selectedQueueSlot.roomId, dateStr, selectedQueueSlot.timeSlot);
    },
    enabled: !!selectedQueueSlot && !!selectedDate,
  });

  const { data: roomDetailsData, refetch: refetchRoomDetails } = useQuery({
    queryKey: ['room-details', selectedQueueSlot?.roomId],
    queryFn: () => {
      if (!selectedQueueSlot) return null;
      return rooms.getByIdWithBookings(selectedQueueSlot.roomId);
    },
    enabled: !!selectedQueueSlot && isReadOnlyMode,
  });

  const approveMutation = useMutation({
    mutationFn: (bookingId: string) => admin.approveBooking(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['queue'] });
      refetchQueue();
      toast.success('Booking approved successfully!');
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Failed to approve booking');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (bookingId: string) => admin.rejectBooking(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['queue'] });
      refetchQueue();
      toast.success('Booking rejected successfully!');
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Failed to reject booking');
    },
  });

  const filteredRooms = roomsData?.filter((room: Room) => {
    if (!selectedDate) return true;
    const roomDate = new Date(room.date);
    return roomDate.toDateString() === selectedDate.toDateString();
  }) || [];

  const room1Slots = filteredRooms.filter((r: Room) => r.roomNumber === 1);
  const room2Slots = filteredRooms.filter((r: Room) => r.roomNumber === 2);

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
  };

  const handleQueueView = (roomId: string, timeSlot: TimeSlot) => {
    setSelectedQueueSlot({ roomId, timeSlot });

    // Find the room to check its status
    const room = roomsData?.find((r: Room) => r.id === roomId);
    const isApproved = room?.status === 'APPROVED';

    // If APPROVED, use read-only mode with room data directly
    // If PENDING/ACTIVE, fetch queue data
    setIsReadOnlyMode(isApproved || false);
    setQueueModalOpen(true);

    if (!isApproved) {
      refetchQueue();
    } else {
      refetchRoomDetails();
    }
  };

  const handleApprove = (bookingId: string) => {
    approveMutation.mutate(bookingId);
  };

  const handleReject = (bookingId: string) => {
    rejectMutation.mutate(bookingId);
  };

  return (
    <div className="min-h-screen bg-primary-50">
      {/* Header */}
      <div className="bg-primary-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-xl font-semibold text-secondary-100">Admin Panel</h1>
              <p className="text-sm text-secondary-100/70">PAF-IAST Library - Room Management</p>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => refetchRooms()}
                isLoading={isLoading}
              >
                🔄 Refresh Data
              </Button>
              <div className="text-right">
                <p className="text-sm font-medium text-secondary-100">{user?.registrationNo}</p>
                <p className="text-xs text-secondary-100/70">Administrator</p>
              </div>
              <Button variant="secondary" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                <div className="mt-4 p-4 bg-primary-100 rounded-lg">
                  <p className="text-sm text-secondary-100/70">Selected Date:</p>
                  <p className="font-medium text-secondary-100">{selectedDate.toLocaleDateString()}</p>
                </div>
              )}
            </div>

            {/* Statistics */}
            <div className="mt-6 bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-secondary-100 mb-4">Today's Overview</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-100/70">Total Bookings:</span>
                  <span className="font-medium text-secondary-100">{filteredRooms.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-100/70">Active Slots:</span>
                  <span className="font-medium text-green-600">
                    {filteredRooms.filter((r: Room) => r.status === 'ACTIVE').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-100/70">Pending Approvals:</span>
                  <span className="font-medium text-yellow-600">
                    {filteredRooms.filter((r: Room) => r.status === 'PENDING').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-100/70">Fully Booked:</span>
                  <span className="font-medium text-blue-600">
                    {filteredRooms.filter((r: Room) => r.status === 'APPROVED').length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Room Management */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-secondary-100 mb-6">Room Management</h2>

              {!selectedDate ? (
                <div className="text-center py-12">
                  <p className="text-secondary-100/70">Please select a date to manage rooms</p>
                </div>
              ) : isLoading ? (
                <div className="text-center py-12">
                  <p className="text-secondary-100/70">Loading room data...</p>
                </div>
              ) : (
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="room1">Room 1</TabsTrigger>
                    <TabsTrigger value="room2">Room 2</TabsTrigger>
                    <TabsTrigger value="data">Data Management</TabsTrigger>
                  </TabsList>

                  <TabsContent value="room1" className="mt-6">
                    <TimeSlotGrid
                      rooms={room1Slots}
                      selectedRoom={1}
                      role="admin"
                      onQueueView={handleQueueView}
                    />
                  </TabsContent>

                  <TabsContent value="room2" className="mt-6">
                    <TimeSlotGrid
                      rooms={room2Slots}
                      selectedRoom={2}
                      role="admin"
                      onQueueView={handleQueueView}
                    />
                  </TabsContent>

                  <TabsContent value="data" className="mt-6">
                    <div className="text-center py-12">
                      <h3 className="text-lg font-medium text-secondary-100 mb-2">Data Management</h3>
                      <p className="text-secondary-100/70 mb-4">
                        Export reports, view analytics, and manage system data
                      </p>
                      <Button variant="primary">Coming Soon</Button>
                    </div>
                  </TabsContent>
                </Tabs>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Queue Management Modal */}
      <Dialog open={queueModalOpen} onOpenChange={(open) => {
        setQueueModalOpen(open);
        if (!open) {
          setIsReadOnlyMode(false);
          setSelectedQueueSlot(null);
        }
      }}>
        <DialogContent className="max-w-[95vw] w-[95vw] max-h-[90vh] h-[90vh] p-6">
          <DialogHeader className="mb-4 flex-shrink-0">
            <DialogTitle className="text-xl">
              {isReadOnlyMode ? 'Approved Bookings' : 'Queue Management'} - {selectedQueueSlot?.timeSlot}
            </DialogTitle>
          </DialogHeader>

          {/* Check if we should show read-only approved bookings */}
          {isReadOnlyMode ? (
            /* READ-ONLY MODE: Show bookings with API data */
            <div className="flex flex-col h-full">
              {/* Summary */}
              <div className="bg-primary-100 p-4 rounded-lg mb-4 flex-shrink-0">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-secondary-100/70">Total Bookings:</p>
                  <p className="text-2xl font-bold text-secondary-100">
                    {roomDetailsData?.data?.room?.bookings?.length || 0}
                  </p>
                </div>
              </div>

              {/* Scrollable Bookings List */}
              <div className="flex-1 overflow-y-auto overflow-x-hidden pr-2 pb-2 space-y-4" style={{ maxHeight: 'calc(90vh - 200px)' }}>
                {(() => {
                  const bookings = roomDetailsData?.data?.room?.bookings || [];

                  return bookings.length > 0 ? bookings.map((booking: Booking, index: number) => {
                    const getStatusColor = (status: string) => {
                      switch (status) {
                        case 'APPROVED':
                          return { border: 'border-green-200', bg: 'bg-green-50', header: 'bg-green-100', badge: 'bg-green-600' };
                        case 'PENDING':
                          return { border: 'border-yellow-200', bg: 'bg-yellow-50', header: 'bg-yellow-100', badge: 'bg-yellow-600' };
                        case 'REJECTED':
                          return { border: 'border-red-200', bg: 'bg-red-50', header: 'bg-red-100', badge: 'bg-red-600' };
                        default:
                          return { border: 'border-primary-200', bg: 'bg-primary-50', header: 'bg-primary-100', badge: 'bg-primary-600' };
                      }
                    };

                    const colors = getStatusColor(booking.requestStatus);

                    return (
                      <div
                        key={booking.id}
                        className={`border-2 ${colors.border} rounded-lg transition-all ${colors.bg}`}
                      >
                        {/* Header with Booking Position */}
                        <div className={`${colors.header} px-4 py-3 rounded-t-lg flex items-center justify-between`}>
                          <span className="font-bold text-lg text-secondary-100">
                            #{index + 1}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className={`px-3 py-1 ${colors.badge} text-white rounded-full text-sm font-medium`}>
                              STATUS: {booking.requestStatus}
                            </span>
                          </div>
                        </div>

                        {/* Content - Read Only */}
                        <div className="p-4">
                          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                            <div>
                              <p className="text-xs text-secondary-100/60">Applicant:</p>
                              <p className="font-medium text-secondary-100 break-words">{booking.applicantName}</p>
                            </div>
                            <div>
                              <p className="text-xs text-secondary-100/60">Registration:</p>
                              <p className="font-medium text-secondary-100 break-words">{booking.student?.registrationNo || booking.registrationNo}</p>
                            </div>
                            <div>
                              <p className="text-xs text-secondary-100/60">Semester:</p>
                              <p className="font-medium text-secondary-100 break-words">{booking.applicantSemester}</p>
                            </div>
                          </div>

                          {/* Members List */}
                          {booking.members && booking.members.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-secondary-100/10">
                              <p className="text-sm font-medium text-secondary-100 mb-2">MEMBERS:</p>
                              <div className="space-y-1">
                                {booking.members.map((member: any, memberIndex: number) => (
                                  <p key={member.id || memberIndex} className="text-sm text-secondary-100/80">
                                    {memberIndex + 1}. {member.name} - {member.registrationNo}
                                  </p>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }) : (
                    <div className="text-center py-8">
                      <p className="text-secondary-100/70">No bookings for this time slot</p>
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : (
            /* QUEUE MODE: Show pending queue */
            queueData?.data && queueData.data.queue && queueData.data.queue.length > 0 ? (
            <div className="flex flex-col h-full">
              {/* Summary */}
              <div className="bg-primary-100 p-4 rounded-lg mb-4 flex-shrink-0">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-secondary-100/70">Total in Queue:</p>
                  <p className="text-2xl font-bold text-secondary-100">{queueData.data.queue.length}</p>
                </div>
              </div>

              {/* Scrollable Queue List */}
              <div className="flex-1 overflow-y-auto overflow-x-hidden pr-2 pb-2 space-y-4" style={{ maxHeight: 'calc(90vh - 200px)' }}>
                {queueData.data.queue.map((booking: Booking, index: number) => (
                  <div
                    key={booking.id}
                    className="border-2 border-primary-200 rounded-lg transition-all hover:border-secondary-100 bg-primary-50"
                  >
                    {/* Header with Queue Position */}
                    <div className="bg-primary-100 px-4 py-3 rounded-t-lg flex items-center justify-between">
                      <span className="font-bold text-lg text-secondary-100">
                        REQUEST #{index + 1}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-yellow-500 text-white rounded-full text-sm font-medium">
                          STATUS: PENDING
                        </span>
                        <span className="text-sm font-medium text-secondary-100">
                          Queue: {index + 1}/{booking.room?.maxQueue || 5}
                        </span>
                      </div>
                    </div>

                    {/* Content with Student Details and Buttons */}
                    <div className="p-4 flex gap-4">
                      {/* Left Side - Student Details */}
                      <div className="flex-[3] space-y-3 pr-4">
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                          <div>
                            <p className="text-xs text-secondary-100/60">Student:</p>
                            <p className="font-medium text-secondary-100 break-words">{booking.applicantName}</p>
                          </div>
                          <div>
                            <p className="text-xs text-secondary-100/60">Registration:</p>
                            <p className="font-medium text-secondary-100 break-words">{booking.student?.registrationNo || booking.registrationNo}</p>
                          </div>
                          <div>
                            <p className="text-xs text-secondary-100/60">Phone:</p>
                            <p className="font-medium text-secondary-100 break-words">{booking.applicantPhone}</p>
                          </div>
                          <div>
                            <p className="text-xs text-secondary-100/60">Email:</p>
                            <p className="font-medium text-secondary-100 break-words">{booking.applicantEmail}</p>
                          </div>
                          <div>
                            <p className="text-xs text-secondary-100/60">Semester:</p>
                            <p className="font-medium text-secondary-100 break-words">{booking.applicantSemester}</p>
                          </div>
                        </div>

                        {/* Members List */}
                        {booking.members && booking.members.length > 0 && (
                          <div>
                            <p className="text-sm font-medium text-secondary-100 mb-2">MEMBERS:</p>
                            <div className="space-y-1">
                              {booking.members.map((member: any, memberIndex: number) => (
                                <p key={member.id || memberIndex} className="text-sm text-secondary-100/80">
                                  {memberIndex + 1}. {member.name} - {member.registrationNo}
                                </p>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Right Side - Action Buttons */}
                      <div className="flex-[1] flex flex-col gap-2 justify-center min-w-[140px]">
                        <Button
                          variant="success"
                          size="sm"
                          className="min-w-[120px]"
                          onClick={() => handleApprove(booking.id)}
                          isLoading={approveMutation.isPending}
                        >
                          ✓ APPROVE
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          className="min-w-[120px]"
                          onClick={() => handleReject(booking.id)}
                          isLoading={rejectMutation.isPending}
                        >
                          ✗ REJECT
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-secondary-100/70">No bookings in queue for this time slot</p>
            </div>
          )
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
