import { getArtEntry } from "@/lib/art";

interface MealArtProps {
  /** Art id from lib/art catalog. Unknown ids fall back to a generic meal illustration. */
  id: string;
  className?: string;
}

export function MealArt({ id, className = "art" }: MealArtProps) {
  const entry = getArtEntry(id);

  return (
    <svg
      className={className}
      viewBox="0 0 120 100"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: entry.svg }}
    />
  );
}

export default MealArt;
