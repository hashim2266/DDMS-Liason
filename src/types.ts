export interface ExtractedEmail {
  id: string;
  email: string;
  name?: string;
  domain: string;
  agencyBadge?: string;
  category: 'to' | 'cc' | 'bcc' | 'general';
  isSelected: boolean;
}

export interface EmailParseResult {
  allEmails: ExtractedEmail[];
  toEmails: ExtractedEmail[];
  ccEmails: ExtractedEmail[];
  bccEmails: ExtractedEmail[];
  rawText: string;
  detectedSubject?: string;
  detectedSender?: string;
}

export interface MinitTemplate {
  id: string;
  title: string;
  category: 'Tindakan' | 'Arahan' | 'Makluman' | 'Kelulusan' | 'Mesyuarat' | 'Khusus';
  text: string;
  variables: string[]; // e.g. ['Pegawai', 'TarikhAkhir', 'NoFail']
  description?: string;
  isCustom?: boolean;
}

export interface SavedContact {
  id: string;
  name: string;
  email: string;
  designation?: string;
  ministry?: string; // e.g., 'JPM', 'MOF', 'JPA', 'KKM'
  division?: string; // e.g., 'Bahagian Pentadbiran'
  groupTag?: string; // e.g., 'JK DDMS', 'Pegawai Kanan'
  notes?: string;
}

export interface DDMSDraft {
  subject: string;
  fileRefNo: string;
  urgency: 'Biasa' | 'Segera' | 'Sangat Segera';
  confidentiality: 'Terbuka' | 'Terhad' | 'Sulit' | 'Rahsia';
  recipientsTo: string[];
  recipientsCc: string[];
  minitTindakan: string;
  attachmentNames: string[];
  notes: string;
  updatedAt: string;
}

export type ActiveTab = 'extractor' | 'minit' | 'directory' | 'ddms-draft' | 'guide';
