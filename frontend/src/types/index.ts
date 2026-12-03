export type UserRole =
  | 'SUPER_ADMIN'
  | 'SCHOOL_ADMIN'
  | 'TEACHER'
  | 'STUDENT'
  | 'PARENT'
  | 'ACCOUNTANT'
  | 'LIBRARIAN';

export interface User {
  id: string;
  username: string;
  email: string | null;
  phone: string | null;
  role: UserRole;
  role_display: string;
  first_name: string;
  last_name: string;
  bangla_name: string;
  avatar: string | null;
  school_id: string | null;
  school_name?: string | null;
  profile?: UserProfile;
}

export interface UserProfile {
  id: string;
  nid_or_birth_cert: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  blood_group: string;
  religion: string;
  present_address: string;
  permanent_address: string;
  district: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
}

export interface School {
  id: string;
  code: string;
  name_en: string;
  name_bn: string;
  eiin_number: string;
  board: string;
  board_display: string;
  established_year: number | null;
  email: string;
  phone: string;
  address: string;
  currency_symbol: string;
  is_active: boolean;
}

export interface AcademicYear {
  id: string;
  school: string;
  name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
}

export interface ClassRoom {
  id: string;
  school: string;
  grade_level: number;
  name_en: string;
  name_bn: string;
  stage: 'PRIMARY' | 'JUNIOR' | 'SECONDARY_SSC';
  stage_display: string;
  section_count: number;
  subject_count: number;
}

export interface Section {
  id: string;
  school: string;
  classroom: string;
  classroom_name: string;
  name: string;
  shift: 'MORNING' | 'DAY';
  shift_display: string;
  medium: 'BANGLA_MEDIUM' | 'ENGLISH_VERSION';
  medium_display: string;
  academic_group: string;
  academic_group_display: string;
  room_number: string;
  capacity: number;
  class_teacher: string | null;
  class_teacher_name?: string | null;
  enrolled_students_count: number;
}

export interface Subject {
  id: string;
  school: string;
  classroom: string;
  classroom_name: string;
  code: string;
  name_en: string;
  name_bn: string;
  academic_group: string;
  total_marks: number;
  has_practical: boolean;
  cq_marks: number;
  mcq_marks: number;
  practical_marks: number;
  pass_marks: number;
}

export interface StudentProfile {
  id: string;
  school: string;
  school_name?: string;
  user: string;
  user_details: User;
  admission_number: string;
  board_registration_no: string | null;
  father_name_en: string;
  father_name_bn: string;
  father_occupation: string;
  mother_name_en: string;
  mother_name_bn: string;
  mother_occupation: string;
  guardian_user: string | null;
  status: 'ACTIVE' | 'INACTIVE' | 'PASSED_OUT' | 'TRANSFERRED';
  status_display: string;
  current_enrollment: StudentEnrollment | null;
}

export interface StudentEnrollment {
  id: string;
  school: string;
  student: string;
  academic_year: string;
  academic_year_name: string;
  section: string;
  section_name: string;
  classroom_name: string;
  roll_number: number;
  enrolled_date: string;
  is_active: boolean;
}

export interface StaffProfile {
  id: string;
  school: string;
  school_name?: string;
  user: string;
  user_details: User;
  employee_id: string;
  designation: string;
  designation_display: string;
  department: string;
  qualification: string;
  joining_date: string | null;
  basic_salary: string | number;
  status: 'ACTIVE' | 'ON_LEAVE' | 'RESIGNED' | 'RETIRED';
  status_display: string;
}

export interface AdmissionApplication {
  id: string;
  school: string;
  application_no: string;
  academic_year: string;
  academic_year_name: string;
  classroom: string;
  classroom_name: string;
  applicant_name_en: string;
  applicant_name_bn: string;
  gender: string;
  date_of_birth: string;
  birth_certificate_no: string;
  religion: string;
  blood_group: string;
  father_name_en: string;
  father_name_bn: string;
  father_phone: string;
  mother_name_en: string;
  mother_name_bn: string;
  guardian_phone: string;
  present_address: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ENROLLED';
  status_display: string;
  created_at: string;
}

export interface StudentAttendance {
  id: string;
  student: string;
  student_name: string;
  admission_number: string;
  section: string;
  section_name: string;
  classroom_name: string;
  date: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
  status_display: string;
  remarks: string;
}

export interface ExamTerm {
  id: string;
  name: string;
  exam_type: string;
  exam_type_display: string;
  academic_year: string;
  academic_year_name: string;
  start_date: string;
  end_date: string;
  is_published: boolean;
}

export interface MarkEntry {
  id: string;
  exam_term: string;
  student: string;
  student_name: string;
  admission_number: string;
  subject: string;
  subject_name: string;
  subject_code: string;
  cq_score: number;
  mcq_score: number;
  practical_score: number;
  total_obtained: number;
  letter_grade: string;
  grade_point: number;
  is_passed: boolean;
}

export interface FeeHead {
  id: string;
  name: string;
  code: string;
  default_amount: number;
  is_recurring: boolean;
}

export interface FeeInvoice {
  id: string;
  invoice_no: string;
  student: string;
  student_name: string;
  admission_number: string;
  fee_head: string | null;
  fee_head_name?: string;
  title: string;
  month: number | null;
  year: number;
  total_amount: number;
  waiver_amount: number;
  net_amount: number;
  paid_amount: number;
  due_amount: number;
  due_date: string;
  status: 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE';
  status_display: string;
  payments: FeePayment[];
  created_at?: string;
  updated_at?: string;
}

export interface FeePayment {
  id: string;
  invoice: string;
  receipt_no: string;
  amount_paid: number;
  payment_method: 'CASH' | 'BKASH' | 'NAGAD' | 'ROCKET' | 'BANK_DEPOSIT';
  payment_method_display: string;
  transaction_id: string;
  paid_at: string;
  received_by_name: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  target_role: 'ALL' | 'STUDENT' | 'TEACHER' | 'PARENT';
  target_role_display: string;
  attachment: string | null;
  is_published: boolean;
  created_at: string;
}

export interface SMSLog {
  id: string;
  recipient_phone: string;
  sms_type: string;
  sms_type_display: string;
  message_body: string;
  status: string;
  status_display: string;
  sent_at: string;
}
