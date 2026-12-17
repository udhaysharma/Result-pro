import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatCGPA(value: number): string {
  return value.toFixed(2);
}

export function getGradeColor(grade: string): string {
  const colors: Record<string, string> = {
    O: 'text-green-400 bg-green-400/10',
    'A+': 'text-green-400 bg-green-400/10',
    A: 'text-yellow-400 bg-yellow-400/10',
    'B+': 'text-yellow-400 bg-yellow-400/10',
    B: 'text-yellow-400 bg-yellow-400/10',
    C: 'text-orange-400 bg-orange-400/10',
    F: 'text-red-400 bg-red-400/10',
  };
  return colors[grade] || 'text-gray-400 bg-gray-400/10';
}

export function getStatusColor(status: string): string {
  return status === 'Pass'
    ? 'text-green-400 bg-green-400/10'
    : 'text-red-400 bg-red-400/10';
}

export function getBranchColor(branch: string): string {
  const colors: Record<string, string> = {
    CSE: 'text-blue-400 bg-blue-400/10',
    ECE: 'text-purple-400 bg-purple-400/10',
    ME: 'text-orange-400 bg-orange-400/10',
    CE: 'text-green-400 bg-green-400/10',
    IT: 'text-cyan-400 bg-cyan-400/10',
    EEE: 'text-red-400 bg-red-400/10',
  };
  return colors[branch] || 'text-yellow-400 bg-yellow-400/10';
}

export function calculateGrade(marksObtained: number, maxMarks: number): string {
  const pct = (marksObtained / maxMarks) * 100;
  if (pct >= 90) return 'O';
  if (pct >= 80) return 'A+';
  if (pct >= 70) return 'A';
  if (pct >= 60) return 'B+';
  if (pct >= 50) return 'B';
  if (pct >= 40) return 'C';
  return 'F';
}

export function calculateSubjectStatus(marksObtained: number, maxMarks: number): 'Pass' | 'Fail' {
  return marksObtained >= maxMarks * 0.4 ? 'Pass' : 'Fail';
}

export function getRemarks(percentage: number): string {
  if (percentage >= 75) return 'Distinction';
  if (percentage >= 60) return 'First Class';
  if (percentage >= 50) return 'Second Class';
  if (percentage >= 40) return 'Pass Class';
  return 'Fail';
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function generateAcademicYears(count = 5): string[] {
  const currentYear = new Date().getFullYear();
  const years: string[] = [];
  for (let i = 0; i < count; i++) {
    const start = currentYear - i;
    const end = (start + 1).toString().slice(-2);
    years.push(`${start}-${end}`);
  }
  return years;
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return `${str.slice(0, length)}...`;
}