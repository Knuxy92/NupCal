/**
 * imageUtils.ts — ฟังก์ชันจัดการรูปภาพ
 *
 * - บีบอัดรูปก่อนเก็บ (ลดขนาดไฟล์)
 * - แปลง Blob ↔ Base64
 * - ค่าบีบอัดดึงจาก config (.env)
 */

import imageCompression from "browser-image-compression";
import { IMAGE_CONFIG } from "@/lib/config";

export interface CompressOptions {
  maxSizeMB?: number;
  maxDimension?: number;
}

/** บีบอัดรูปภาพ — return เป็น File ที่บีบอัดแล้ว */
export async function compressImage(file: File, options?: CompressOptions): Promise<File> {
  try {
    const compressedFile = await imageCompression(file, {
      maxSizeMB: options?.maxSizeMB ?? IMAGE_CONFIG.maxSizeMB,
      maxWidthOrHeight: options?.maxDimension ?? IMAGE_CONFIG.maxDimension,
      useWebWorker: true,
      fileType: IMAGE_CONFIG.format as "image/webp",
    });
    return compressedFile;
  } catch (error) {
    console.error("บีบอัดรูปล้มเหลว:", error);
    // ถ้าบีบอัดไม่ได้ ส่งไฟล์เดิมกลับ
    return file;
  }
}

/** แปลง Blob/File เป็น Base64 string */
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** แปลง Base64 กลับเป็น Blob */
export function base64ToBlob(base64: string): Blob {
  const [header, data] = base64.split(",");
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/webp";
  const byteString = atob(data);
  const arrayBuffer = new ArrayBuffer(byteString.length);
  const uint8Array = new Uint8Array(arrayBuffer);

  for (let i = 0; i < byteString.length; i++) {
    uint8Array[i] = byteString.charCodeAt(i);
  }

  return new Blob([arrayBuffer], { type: mime });
}
