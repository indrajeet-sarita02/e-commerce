import slugifyLib from 'slugify';

export function generateSlug(name: string): string {
  return slugifyLib(name, { lower: true, strict: true });
}

export async function ensureUniqueSlug(
  baseSlug: string,
  checkUnique: (slug: string) => Promise<boolean>
): Promise<string> {
  let slug = baseSlug;
  let counter = 1;
  while (await checkUnique(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
  return slug;
}
