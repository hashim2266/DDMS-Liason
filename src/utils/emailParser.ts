import { ExtractedEmail, EmailParseResult } from '../types';

export function getAgencyBadge(domain: string): string {
  const d = domain.toLowerCase();
  if (d.includes('pmo') || d.includes('jpm')) return 'JPM / PMO';
  if (d.includes('mof')) return 'Kementerian Kewangan (MOF)';
  if (d.includes('jpa')) return 'Jabatan Perkhidmatan Awam (JPA)';
  if (d.includes('mampu') || d.includes('jdn')) return 'JDN / MAMPU';
  if (d.includes('moh') || d.includes('kkm')) return 'Kementerian Kesihatan (KKM)';
  if (d.includes('moe') || d.includes('kpm')) return 'Kementerian Pendidikan (KPM)';
  if (d.includes('mohe') || d.includes('kpt')) return 'Kementerian Pengajian Tinggi (KPT)';
  if (d.includes('kdn')) return 'Kementerian Dalam Negeri (KDN)';
  if (d.includes('kln')) return 'Kementerian Luar Negeri (KLN)';
  if (d.endsWith('.gov.my')) return 'Agensi Kerajaan';
  if (d.endsWith('.edu.my')) return 'Institusi Pendidikan';
  return 'Lain-Lain';
}

export function cleanNameFromEmail(emailStr: string, rawName?: string): string {
  if (rawName && rawName.trim().length > 1) {
    return rawName.replace(/["']/g, '').trim();
  }

  const username = emailStr.split('@')[0];
  const cleaned = username
    .replace(/[._-]/g, ' ')
    .replace(/\d+/g, '')
    .trim();

  if (!cleaned) return emailStr;

  return cleaned
    .split(' ')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function parseRawEmailText(rawText: string): EmailParseResult {
  if (!rawText || !rawText.trim()) {
    return {
      allEmails: [],
      toEmails: [],
      ccEmails: [],
      bccEmails: [],
      rawText: '',
    };
  }

  const lines = rawText.split('\n');
  const allEmailsMap = new Map<string, ExtractedEmail>();

  let currentCategory: 'to' | 'cc' | 'bcc' | 'general' = 'general';
  let detectedSubject = '';
  let detectedSender = '';

  const fullEmailRegex = /(?:"?([^"<>\n]+)"?\s*)?<?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})>?/g;

  lines.forEach(line => {
    const lowerLine = line.toLowerCase().trim();

    if (lowerLine.startsWith('to:') || lowerLine.startsWith('kepada:')) {
      currentCategory = 'to';
    } else if (lowerLine.startsWith('cc:') || lowerLine.startsWith('salinan:') || lowerLine.startsWith('sk:')) {
      currentCategory = 'cc';
    } else if (lowerLine.startsWith('bcc:')) {
      currentCategory = 'bcc';
    } else if (lowerLine.startsWith('from:') || lowerLine.startsWith('daripada:')) {
      currentCategory = 'general';
    } else if (lowerLine.startsWith('subject:') || lowerLine.startsWith('tajuk:')) {
      detectedSubject = line.replace(/^(subject|tajuk):\s*/i, '').trim();
    }

    let match;
    fullEmailRegex.lastIndex = 0;
    while ((match = fullEmailRegex.exec(line)) !== null) {
      const rawName = match[1];
      const email = match[2].toLowerCase().trim();

      if (email && !email.includes('example.com') && email.length > 5) {
        const domain = email.split('@')[1] || '';
        const existing = allEmailsMap.get(email);

        if (!existing) {
          const newEntry: ExtractedEmail = {
            id: email,
            email,
            name: cleanNameFromEmail(email, rawName),
            domain,
            agencyBadge: getAgencyBadge(domain),
            category: currentCategory,
            isSelected: true,
          };
          allEmailsMap.set(email, newEntry);
          if (lowerLine.startsWith('from:') || lowerLine.startsWith('daripada:')) {
            detectedSender = email;
          }
        } else if (existing.category === 'general' && currentCategory !== 'general') {
          existing.category = currentCategory;
        }
      }
    }
  });

  const allEmails = Array.from(allEmailsMap.values());
  const toEmails = allEmails.filter(e => e.category === 'to' || e.category === 'general');
  const ccEmails = allEmails.filter(e => e.category === 'cc');
  const bccEmails = allEmails.filter(e => e.category === 'bcc');

  return {
    allEmails,
    toEmails: toEmails.length > 0 ? toEmails : allEmails,
    ccEmails,
    bccEmails,
    rawText,
    detectedSubject,
    detectedSender,
  };
}

export function formatEmailsForClipboard(
  emails: ExtractedEmail[],
  format: 'comma' | 'semicolon' | 'newline' | 'ddms' | 'names'
): string {
  if (!emails || emails.length === 0) return '';

  const selected = emails.filter(e => e.isSelected);
  if (selected.length === 0) return '';

  switch (format) {
    case 'comma':
      return selected.map(e => e.email).join(', ');
    case 'semicolon':
      return selected.map(e => e.email).join('; ');
    case 'newline':
      return selected.map(e => e.email).join('\n');
    case 'ddms':
      return selected.map(e => `${e.name || e.email} <${e.email}>`).join('; ');
    case 'names':
      return selected.map(e => `${e.name || e.email} (${e.email})`).join('\n');
    default:
      return selected.map(e => e.email).join(', ');
  }
}
