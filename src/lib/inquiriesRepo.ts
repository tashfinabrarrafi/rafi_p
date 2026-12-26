import {getSupabaseAdmin} from './supabaseAdmin';

export interface InquiryRecord {
  id: string;
  source: 'lets-talk' | 'contact';
  name: string;
  contact: string;
  subject: string;
  message: string;
  read: boolean;
  archived: boolean;
  createdAt: string;
}

interface InquiryDbRow {
  id: string;
  source: 'lets-talk' | 'contact';
  name: string;
  contact: string;
  subject: string;
  message: string;
  read: boolean;
  archived: boolean;
  created_at: string;
}

export function mapInquiryRow(row: InquiryDbRow): InquiryRecord {
  return {
    id: row.id,
    source: row.source,
    name: row.name,
    contact: row.contact,
    subject: row.subject,
    message: row.message,
    read: row.read,
    archived: row.archived,
    createdAt: row.created_at,
  };
}

export async function listInquiries(): Promise<InquiryRecord[]> {
  const supabase = getSupabaseAdmin();
  const {data, error} = await supabase
    .from('inquiries')
    .select('id, source, name, contact, subject, message, read, archived, created_at')
    .order('created_at', {ascending: false})
    .limit(500);

  if (error) {
    throw new Error(error.message);
  }
  return (data ?? []).map((row) => mapInquiryRow(row as InquiryDbRow));
}

export async function countUnreadInquiries(): Promise<number> {
  const supabase = getSupabaseAdmin();
  const {count, error} = await supabase
    .from('inquiries')
    .select('id', {count: 'exact', head: true})
    .eq('read', false)
    .eq('archived', false);

  if (error) {
    throw new Error(error.message);
  }
  return count ?? 0;
}
