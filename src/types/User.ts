export interface User {
  id?: string | number;
  firstname?: string;
  lastname?: string;
  full_name?: string;
  email?: string;
  email_verified_at?: string | null;
  force_password_change?: boolean | number | string;
  force_password_reset?: boolean | null;
  image?: string | null;
  image_url?: string | null;
  document_type?: 'V' | 'J' | 'G' | null;
  document_number?: string | null;
  gender?: 'male' | 'female' | 'other' | null;
  date_of_birth?: string | Date | null;
  phone_number?: string | null;
  municipality?: string | number | null;
  address?: string | null;
  employee?: unknown[] | null;
  company_rif?: string | null;
  company_name?: string | null;
  company_address?: string | null;
  company_number1?: string | null;
  company_number2?: string | null;
  [k: string]: unknown;
}