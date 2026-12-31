/**
 * storage.ts — จัดการ IndexedDB สำหรับเก็บข้อมูลมื้ออาหาร
 *
 * ฟีเจอร์:
 * - เก็บรูปภาพ (blob) + metadata
 * - ลบอัตโนมัติเมื่อเกินจำนวนวันที่กำหนด (จาก config)
 * - CRUD operations ครบ
 */

import { STORAGE_CONFIG, type MealItem } from "@/lib/config";

const DB_NAME = "nupcal-db";
const DB_VERSION = 1;
const STORE_NAME = "meals";

// โครงสร้างข้อมูลมื้ออาหาร
export interface Meal {
  id: string;
  imageData: string; // base64 ของรูปที่บีบอัดแล้ว (รูปแรก)
  imageDatas?: string[]; // base64 ของทุกรูปตามลำดับ (index 0 = รูปแรก)
  createdAt: number; // timestamp
  calories?: number; // แคลอรี่
  type?: "meal" | "snack"; // ประเภทอาหาร (มื้อหลัก/ขนม)
  protein?: number; // โปรตีน (กรัม)
  carbs?: number; // คาร์บ (กรัม)
  fat?: number; // ไขมัน (กรัม)
  description?: string; // ชื่อ/คำอธิบายอาหาร
  artId?: string; // id ของภาพวาด SVG จาก lib/art
  items?: MealItem[]; // รายการอาหารที่วิเคราะห์ได้
}

/** เปิด IndexedDB connection */
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    // สร้าง object store ถ้ายังไม่มี
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** บันทึกมื้ออาหารใหม่ */
export async function saveMeal(
  imageData: string,
  metadata?: {
    description?: string;
    calories?: number;
    type?: "meal" | "snack";
    protein?: number;
    carbs?: number;
    fat?: number;
    artId?: string;
    items?: MealItem[];
    imageDatas?: string[];
  }
): Promise<Meal> {
  const db = await openDB();
  const meal: Meal = {
    id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    imageData,
    createdAt: Date.now(),
    type: "meal", // default เป็น meal ถ้าไม่ส่งมา
    ...metadata,
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(meal);
    tx.oncomplete = () => resolve(meal);
    tx.onerror = () => reject(tx.error);
  });
}

/** คืนมื้ออาหารที่เพิ่งลบกลับเข้า IndexedDB (ใช้กับ Undo) */
export async function restoreMeal(meal: Meal): Promise<void> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(meal);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** ดึงมื้ออาหารทั้งหมด (เรียงจากใหม่ → เก่า) */
export async function getMeals(): Promise<Meal[]> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => {
      const meals = (request.result as Meal[]).sort(
        (a, b) => b.createdAt - a.createdAt
      );
      resolve(meals);
    };
    request.onerror = () => reject(request.error);
  });
}

/** ดึงมื้ออาหารของวันนี้ */
export async function getTodayMeals(): Promise<Meal[]> {
  const allMeals = await getMeals();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  return allMeals.filter((meal) => meal.createdAt >= todayStart.getTime());
}

/** ลบมื้ออาหารตาม ID */
export async function deleteMeal(id: string): Promise<void> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** ลบรูปที่เก่ากว่าจำนวนวันที่กำหนด (จาก .env) */
export async function cleanupExpired(): Promise<number> {
  const db = await openDB();
  const expiryTime =
    Date.now() - STORAGE_CONFIG.expiryDays * 24 * 60 * 60 * 1000;

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();
    let deletedCount = 0;

    request.onsuccess = () => {
      const meals = request.result as Meal[];
      for (const meal of meals) {
        if (meal.createdAt < expiryTime) {
          store.delete(meal.id);
          deletedCount++;
        }
      }
    };

    tx.oncomplete = () => resolve(deletedCount);
    tx.onerror = () => reject(tx.error);
  });
}
