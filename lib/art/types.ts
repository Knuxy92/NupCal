export type ArtCategory =
  | "rice"
  | "noodle"
  | "soup"
  | "stir"
  | "grill"
  | "salad"
  | "dessert"
  | "snack"
  | "drink"
  | "other";

export interface ArtEntry {
  /** Unique kebab-case id used in storage and AI structured output. */
  id: string;
  /** Thai display name for reference/debug. */
  name: string;
  category: ArtCategory;
  /** Thai/English match terms for legacy meals without an AI-selected artId. */
  keywords: string[];
  /** Pastel card background behind the illustration. */
  bg: string;
  /** Inner SVG markup for a 0 0 120 100 viewBox (no outer <svg>, no <script>/<style>/<text>). */
  svg: string;
}
