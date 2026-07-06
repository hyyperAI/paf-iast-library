import { useState, useEffect, Fragment } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { bookings } from '../lib/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog';
import Button from './ui/Button';
import Input from './ui/Input';
import Select from './ui/Select';
import SuccessDialog from './SuccessDialog';
import { convertTo12Hour } from '../utils/timeFormat';
import type { Room, TimeSlot } from '../types/api';
import type { ApiError } from '../types/common';

interface StudentFormData {
  registrationNo: string;
  name: string;
  phoneNumber: string;
  email: string;
  semester: string;
  members: Array<{ name: string; registrationNo: string }>;
}

const studentFormSchema = z.object({
  registrationNo: z.string()
    .regex(/^[0-9]{4}-[A-Z]{2,3}-[0-9]{3,4}$/, 'Invalid registration number (e.g., 2021-CS-123)'),
  name: z.string()
    .min(2, 'Name must have at least 2 words')
    .regex(/^[a-zA-Z\s]+$/, 'Name should only contain letters'),
  phoneNumber: z.string()
    .regex(/^\+92[0-9]{10}$/, 'Invalid phone number (e.g., +923001234567)'),
  email: z.string().email('Invalid email address'),
  semester: z.string().min(1, 'Semester is required'),
  members: z.array(z.object({
    name: z.string().min(1, 'Member name is required'),
    registrationNo: z.string().regex(/^[0-9]{4}-[A-Z]{2,3}-[0-9]{3,4}$/, 'Invalid registration number'),
  })),
});

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room;
  timeSlot: TimeSlot;
  date: Date;
}

const BookingModal = ({ isOpen, onClose, room, timeSlot, date }: BookingModalProps) => {
  const queryClient = useQueryClient();
  const [totalMembers, setTotalMembers] = useState(1);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      registrationNo: '',
      name: '',
      phoneNumber: '',
      email: '',
      semester: '',
      members: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'members',
  });

  // Reset form and members when modal opens
  useEffect(() => {
    if (isOpen) {
      reset({
        registrationNo: '',
        name: '',
        phoneNumber: '',
        email: '',
        semester: '',
        members: [],
      });
      setTotalMembers(1);
      setShowSuccessDialog(false);
    }
  }, [isOpen, reset]);

  // Sync fields with totalMembers
  useEffect(() => {
    if (!isOpen) return;

    const newMembers = Math.max(0, totalMembers - 1);
    const currentCount = fields.length;

    // Add fields if needed
    if (newMembers > currentCount) {
      for (let i = currentCount; i < newMembers; i++) {
        append({ name: '', registrationNo: '' });
      }
    }
    // Remove fields if needed
    else if (newMembers < currentCount) {
      for (let i = currentCount - 1; i >= newMembers; i--) {
        remove(i);
      }
    }
  }, [isOpen, totalMembers, fields.length, append, remove]);

  const bookingMutation = useMutation({
    mutationFn: (data: StudentFormData) => {
      const bookingData = {
        roomId: room.id,
        registrationNo: data.registrationNo,
        applicantName: data.name,
        applicantPhone: data.phoneNumber,
        applicantEmail: data.email,
        applicantSemester: data.semester,
        groupMemberCount: totalMembers,
        members: data.members.length > 0 ? data.members : undefined,
      };
      return bookings.create(bookingData);
    },
    onSuccess: () => {
      setShowSuccessDialog(true);
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Booking failed. Please try again.');
    },
  });

  const onSubmit = (data: StudentFormData) => {
    bookingMutation.mutate(data);
  };

  const handleTotalMembersChange = (count: number) => {
    const newCount = Math.max(1, Math.min(5, count));
    setTotalMembers(newCount);
  };

  const handleRemoveMember = (index: number) => {
    remove(index);
    // Also update total members to keep them in sync
    setTotalMembers(totalMembers - 1);
  };

  return (
    <Fragment>
      <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" role="dialog" aria-labelledby="booking-modal-title" aria-describedby="booking-modal-description">
        <DialogHeader>
          <DialogTitle id="booking-modal-title">Book Study Room</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="bg-primary-100 p-4 rounded-lg space-y-2" aria-label="Booking details">
            <div className="flex justify-between text-sm">
              <span className="text-secondary-100/70">Room:</span>
              <span className="font-medium">Room {room.roomNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-secondary-100/70">Date:</span>
              <span className="font-medium">{date.toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-secondary-100/70">Time:</span>
              <span className="font-medium">{convertTo12Hour(timeSlot)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-secondary-100/70">Status:</span>
              <span className="font-medium text-secondary-100">Queue: {Math.max(0, room.queueCount - 1)}/5</span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" role="form" aria-label="Booking form">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-secondary-100">Student Details</h3>

              <div className="grid grid-cols-1 gap-4">
                <Input
                  label="Registration Number"
                  placeholder="2021-CS-123"
                  {...register('registrationNo')}
                  error={errors.registrationNo?.message}
                  aria-label="Student registration number"
                />

                <Input
                  label="Full Name"
                  placeholder="John Doe"
                  {...register('name')}
                  error={errors.name?.message}
                  aria-label="Student full name"
                />

                <Input
                  label="Phone Number"
                  placeholder="+923001234567"
                  {...register('phoneNumber')}
                  error={errors.phoneNumber?.message}
                  aria-label="Student phone number"
                />

                <Input
                  label="Email Address"
                  placeholder="student@paf-iast.edu.pk"
                  type="email"
                  {...register('email')}
                  error={errors.email?.message}
                  aria-label="Student email address"
                />

                <Select
                  label="Semester"
                  options={[
                    { value: '1st', label: '1st Semester' },
                    { value: '2nd', label: '2nd Semester' },
                    { value: '3rd', label: '3rd Semester' },
                    { value: '4th', label: '4th Semester' },
                    { value: '5th', label: '5th Semester' },
                    { value: '6th', label: '6th Semester' },
                    { value: '7th', label: '7th Semester' },
                    { value: '8th', label: '8th Semester' },
                  ]}
                  {...register('semester')}
                  error={errors.semester?.message}
                  aria-label="Student current semester"
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-secondary-100">Group Members (Optional)</h3>

              <div>
                <label className="block text-sm font-medium text-secondary-100 mb-2" id="total-members-label">
                  Total Members (1-5)
                </label>
                <div className="flex gap-2" role="group" aria-labelledby="total-members-label">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleTotalMembersChange(totalMembers - 1)}
                    disabled={totalMembers <= 1}
                    className="w-10"
                    aria-label="Decrease member count"
                  >
                    -
                  </Button>
                  <div
                    className="flex-1 text-center py-2 bg-primary-100 rounded-md font-medium"
                    aria-live="polite"
                    aria-atomic="true"
                    role="status"
                  >
                    {totalMembers}
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleTotalMembersChange(totalMembers + 1)}
                    disabled={totalMembers >= 5}
                    className="w-10"
                    aria-label="Increase member count"
                  >
                    +
                  </Button>
                </div>
                <p className="text-xs text-secondary-100/70 mt-1">
                  Total members including yourself. Add group members below.
                </p>
              </div>

              <div className="space-y-3">
                {fields.map((field, idx) => (
                  <div key={field.id} className="p-4 bg-primary-50 rounded-lg space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-medium text-secondary-100">
                        Member {idx + 1} Details
                      </label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveMember(idx)}
                        className="text-red-600 hover:text-red-700 h-8"
                        aria-label={`Remove member ${idx + 1}`}
                      >
                        Remove
                      </Button>
                    </div>
                    <Input
                      placeholder="Member Name"
                      {...register(`members.${idx}.name`)}
                      error={errors.members?.[idx]?.name?.message}
                      aria-label={`Member ${idx + 1} name`}
                    />
                    <Input
                      placeholder="2021-CS-456"
                      {...register(`members.${idx}.registrationNo`)}
                      error={errors.members?.[idx]?.registrationNo?.message}
                      aria-label={`Member ${idx + 1} registration number`}
                    />
                  </div>
                ))}
                {fields.length === 0 && (
                  <p className="text-sm text-secondary-100/70 text-center py-4">
                    No additional members. You will be booking alone.
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-2 pt-4 border-t border-secondary-100/20">
              <Button
                type="button"
                variant="secondary"
                onClick={onClose}
                className="flex-1"
                disabled={bookingMutation.isPending}
                aria-label="Cancel booking and close modal"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                className="flex-1"
                isLoading={bookingMutation.isPending}
                disabled={bookingMutation.isPending}
                aria-label="Submit booking request"
              >
                Submit Booking
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>

    {/* Success Dialog */}
    <SuccessDialog
      isOpen={showSuccessDialog}
      onClose={() => {
        setShowSuccessDialog(false);
        onClose();
        reset();
      }}
      roomNumber={room.roomNumber}
      date={date}
      timeSlot={timeSlot}
      queuePosition={Math.max(0, room.queueCount || 0)}
    />
    </Fragment>
  );
};

export default BookingModal;
