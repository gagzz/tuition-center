export interface Student {
  id: number;
  fullName: string;
  parentName?: string | null;
  address?: string | null;
  phone?: string | null;
  emergencyContact?: string | null;
  school?: string | null;
  enrollmentDate?: string | null;
  status?: string | null;
}

export interface Subject {
  id: number;
  name: string;
  standardFee?: number | null;
}

export interface Lead {
  id: number;
  parentName: string | null;
  studentName: string | null;
  phone: string | null;
  school: string | null;
  interestedSubject: string | null;
  enquiryDate: string | null;
  source: string | null;
  status: string | null;
}

export interface Teacher {
  id: number;
  name: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  joiningDate?: string | null;
  status?: string | null;
}

export interface DashboardData {
  students: Student[];
  subjects: Subject[];
  leads: Lead[];
  teachers: Teacher[];
}

