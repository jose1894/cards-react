export type Gender = 'male' | 'female' | 'other' | null;

export interface ProfileFormState {
  image: File | string | null;
  image_url: string | null;
  document_type: string;
  document_number: string;
  firstname: string;
  lastname: string;
  gender: Gender;
  date_of_birth: string | null;
  email: string;
  phone_number: string;
  municipality: string;
  address: string;
  employee: unknown[] | null;
  company_rif: string | null;
  company_name: string | null;
  company_address: string | null;
  company_number1: string | null;
  company_number2: string | null;
  [k: string]: unknown;
}

export interface BankDocument {
  id: number;
  label: string;
  uid: boolean;
  tax_id: boolean;
  file: File | null;
  status?: 'approved' | 'pending' | null;
  disabled?: boolean;
}

export interface Reference {
  id: number;
  name: string;
  phone: string;
}
