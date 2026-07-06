import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

export interface StudentData {
  registrationNo: string;
  name: string;
  phoneNumber: string;
  email: string;
  semester: string;
}

interface StudentContextType {
  studentData: StudentData | null;
  setStudentData: (data: StudentData) => void;
  clearStudentData: () => void;
  hasStudentData: boolean;
}

const StudentContext = createContext<StudentContextType | undefined>(undefined);

const STORAGE_KEY = 'studentBookingData';

export const StudentProvider = ({ children }: { children: ReactNode }) => {
  const [studentData, setStudentDataState] = useState<StudentData | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setStudentDataState(JSON.parse(stored));
      } catch (error) {
        console.error('Error parsing stored student data:', error);
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const setStudentData = (data: StudentData) => {
    setStudentDataState(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const clearStudentData = () => {
    setStudentDataState(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const value = {
    studentData,
    setStudentData,
    clearStudentData,
    hasStudentData: !!studentData,
  };

  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>;
};

export const useStudent = () => {
  const context = useContext(StudentContext);
  if (context === undefined) {
    throw new Error('useStudent must be used within a StudentProvider');
  }
  return context;
};
