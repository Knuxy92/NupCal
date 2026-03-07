/**
 * routes.ts — รวมเส้นทางทั้งหมดไว้ที่เดียว
 *
 * ใช้แทน hardcode path ในทุกที่ เมื่อต้องเปลี่ยน path แก้ที่นี่จุดเดียว
 */

export const ROUTES = {
  HOME: "/",
  CAPTURE: "/capture",
  HISTORY: "/history",
} as const;

// ประเภทของ route (ใช้สำหรับ type-safe)
export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];
