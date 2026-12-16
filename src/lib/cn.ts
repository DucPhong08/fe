export type ClassValue = string | number | boolean | null | undefined;

export function cn(...inputs: ClassValue[]): string {
  const classes: string[] = [];
  for (const item of inputs) {
    if (typeof item === 'string' && item.trim()) {
      classes.push(item.trim());
    }
  }
  return classes.join(' ');
}
