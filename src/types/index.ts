export type Role = "super_admin" | "admin" | "hod" | "teacher" | "student" | "parent";

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: Role;
  phone?: string;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
}

export interface Student {
  id: string;
  user_id: string;
  admission_no: string;
  date_of_birth?: string;
  gender?: string;
  class_id?: string;
  enrolled_at: string;
  // joined
  first_name?: string;
  last_name?: string;
  email?: string;
  class_name?: string;
}

export interface Teacher {
  id: string;
  user_id: string;
  employee_no: string;
  qualification?: string;
  date_of_join?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
}

export interface Class {
  id: string;
  name: string;
  level: string;
  teacher_id?: string;
  term_id?: string;
  teacher_name?: string;
}

export interface Term {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  target_role?: Role[];
  author_id?: string;
  published: boolean;
  created_at: string;
}
