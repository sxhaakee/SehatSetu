import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string | undefined): string {
  if (!date) return 'N/A';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-IN', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
}

export function calculateAge(dateOfBirth: Date | string | any): number {
  if (!dateOfBirth) return 0;
  
  // Handle Firestore Timestamp
  let birthDate: Date;
  if (dateOfBirth.toDate && typeof dateOfBirth.toDate === 'function') {
    birthDate = dateOfBirth.toDate();
  } else if (typeof dateOfBirth === 'string') {
    birthDate = new Date(dateOfBirth);
  } else if (dateOfBirth instanceof Date) {
    birthDate = dateOfBirth;
  } else {
    return 0;
  }
  
  if (isNaN(birthDate.getTime())) return 0;
  
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}

export function calculateBMI(weight: number, heightInCm: number): number {
  const heightInMeters = heightInCm / 100;
  const bmi = weight / (heightInMeters * heightInMeters);
  return parseFloat(bmi.toFixed(1));
}

export function getDaysAgo(date: Date | string | undefined | any): number | null {
  if (!date) return null;
  
  // Handle Firestore Timestamp
  let d: Date;
  if (date.toDate && typeof date.toDate === 'function') {
    // Firestore Timestamp
    d = date.toDate();
  } else if (typeof date === 'string') {
    d = new Date(date);
  } else if (date instanceof Date) {
    d = date;
  } else {
    // Unknown format, return null
    return null;
  }
  
  // Check if date is valid
  if (isNaN(d.getTime())) {
    return null;
  }
  
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - d.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export function isCompliant(lastCheckupDate: Date | string | undefined | any): boolean {
  const daysAgo = getDaysAgo(lastCheckupDate);
  if (daysAgo === null) return false;
  return daysAgo <= 30;
}

export function getComplianceStatus(lastCheckupDate: Date | string | undefined | any): 'GREEN' | 'RED' {
  return isCompliant(lastCheckupDate) ? 'GREEN' : 'RED';
}
