
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export function generateUniqueSlug(text: string): string {
  const baseSlug = generateSlug(text);
  const suffix = Date.now().toString().slice(-4);
  return `${baseSlug}-${suffix}`;
}