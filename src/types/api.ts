export interface Student {
  id: string;
  registrationNo: string;
  phoneNumber: string;
  email: string;
  semester: string;
  role: 'STUDENT' | 'ADMIN';
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  roomNumber: number;
  date: string;
  timeSlot: string;
  status: 'ACTIVE' | 'PENDING' | 'APPROVED';
  queueCount: number;
  maxQueue: number;
  createdAt: string;
  updatedAt: string;
  bookings: Booking[];
}

export interface Member {
  id: string;
  bookingId: string;
  name: string;
  registrationNo: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  studentId?: string;
  registrationNo: string;
  roomId: string;
  applicantName: string;
  applicantPhone: string;
  applicantEmail: string;
  applicantSemester: string;
  groupMemberCount: number;
  requestStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  queuePosition: number;
  createdAt: string;
  updatedAt: string;
  student?: Student;
  room: Room;
  members: Member[];
}

export interface QueueItem extends Booking {
  queuePosition: number;
}

export interface QueueStatus {
  queue: QueueItem[];
  queueCount: number;
  maxQueue: number;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: Student;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: number;
    message: string;
  };
}

export interface LoginCredentials {
  registrationNo: string;
  password: string;
}

export interface RegisterData {
  registrationNo: string;
  phoneNumber: string;
  email: string;
  semester: string;
  password: string;
}

export interface BookingFormData {
  roomId: string;
  applicantName: string;
  applicantPhone: string;
  applicantEmail: string;
  applicantSemester: string;
  groupMemberCount: number;
  members: { name: string; registrationNo: string }[];
}

export type TimeSlot =
  | '9:00-10:00'
  | '10:00-11:00'
  | '11:00-12:00'
  | '12:00-13:00'
  | '13:00-14:00'
  | '14:00-15:00'
  | '15:00-16:00'
  | '16:00-17:00';

export const TIME_SLOTS: TimeSlot[] = [
  '9:00-10:00',
  '10:00-11:00',
  '11:00-12:00',
  '12:00-13:00',
  '13:00-14:00',
  '14:00-15:00',
  '15:00-16:00',
  '16:00-17:00',
];
