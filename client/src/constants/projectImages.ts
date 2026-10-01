// Grabs every image in src/assets/images/projectimage/ at build time.
// Move/copy your project screenshots into that folder.
const imageModules = import.meta.glob(
  "../assets/images/projectimage/*.{png,jpg,jpeg,webp,PNG,JPG,JPEG}",
  { eager: true, import: "default" }
) as Record<string, string>;

export function getProjectImage(filename: string): string {
  if (/^https?:\/\//i.test(filename)) {
    return filename;
  }

  const match = Object.entries(imageModules).find(([path]) =>
    path.endsWith(filename)
  );
  return match ? match[1] : "";
}