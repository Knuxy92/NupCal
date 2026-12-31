"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera as CameraIcon,
  Check,
  ChevronDown,
  Cookie,
  ImagePlus,
  MessageSquareText,
  Plus,
  ScanLine,
  Search,
  Sparkles,
  SwitchCamera,
  Type,
  Utensils,
  X,
} from "lucide-react";
import { compressImage, blobToBase64 } from "@/lib/imageUtils";
import { getMeals, Meal } from "@/lib/storage";
import { ART_CATALOG, type ArtCategory } from "@/lib/art";
import type { AnalyzeJobRequest } from "@/lib/analyzeRequest";
import { MealArt } from "@/components/MealArt";
import {
  PendingAnalysisSubmitError,
  usePendingAnalyses,
} from "@/components/PendingAnalysisProvider";

export type InputMode = "food" | "label" | "text";

interface CameraProps {
  initialMode?: InputMode;
  onCapture?: (meal: Meal) => void;
}

interface PhotoItem {
  id: string;
  file: File;
  url: string;
}

const MODES: { value: InputMode; label: string; icon: typeof Utensils }[] = [
  { value: "food", label: "อาหาร", icon: Utensils },
  { value: "label", label: "ฉลาก", icon: ScanLine },
  { value: "text", label: "พิมพ์ชื่อ", icon: Type },
];

const DEFAULT_QUICK_FOODS = ["ข้าวมันไก่", "ลาเต้เย็น", "สลัดอกไก่"];
const QUICK_FOOD_COUNT = 3;
const MAX_SEARCH_RESULTS = 6;
const MAX_PHOTOS = 8;
const MAX_TEXT_ITEMS = 12;
const MULTI_PHOTO_COMPRESS = { maxSizeMB: 0.3, maxDimension: 700 };
const MAX_TOTAL_BASE64_LENGTH = 4_000_000;

let photoSequence = 0;
function nextPhotoId() {
  photoSequence += 1;
  return `photo_${Date.now()}_${photoSequence}`;
}

interface MenuDraft {
  id: string;
  name: string;
  amount: string;
}

let menuSequence = 0;
function nextMenuId() {
  menuSequence += 1;
  return `menu_${Date.now()}_${menuSequence}`;
}

function createMenuDraft(): MenuDraft {
  return { id: nextMenuId(), name: "", amount: "" };
}

const INITIAL_MENU_ID = "menu_initial";

const CATEGORY_LABELS: Record<ArtCategory, string> = {
  rice: "ข้าว",
  noodle: "เส้น",
  soup: "ต้ม/แกง",
  stir: "ผัด",
  grill: "ย่าง/ทอด",
  salad: "ยำ/สลัด",
  dessert: "ของหวาน",
  snack: "ของว่าง",
  drink: "เครื่องดื่ม",
  other: "อื่น ๆ",
};

function normalizeSearch(value: string): string {
  return value.toLowerCase().normalize("NFC").replace(/\s+/g, " ").trim();
}

function cleanMenuName(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
}

interface MenuOption {
  id: string;
  name: string;
  categoryLabel: string;
  bg: string;
  searchText: string;
}

const SEARCH_MENUS: MenuOption[] = ART_CATALOG.filter(
  (entry) => !entry.id.startsWith("fallback-")
).map((entry) => {
  const name = cleanMenuName(entry.name) || entry.name;
  return {
    id: entry.id,
    name,
    categoryLabel: CATEGORY_LABELS[entry.category] ?? "เมนู",
    bg: entry.bg,
    searchText: normalizeSearch([name, entry.name, ...entry.keywords].join(" ")),
  };
});

function findMenuByName(name: string): MenuOption | null {
  const normalized = normalizeSearch(name);
  if (!normalized) return null;
  const exact = SEARCH_MENUS.find((item) => normalizeSearch(item.name) === normalized);
  if (exact) return exact;
  return searchMenus(normalized)[0] ?? null;
}

function searchMenus(query: string): MenuOption[] {
  const normalized = normalizeSearch(query);
  if (!normalized) return [];
  const tokens = normalized.split(" ").filter(Boolean);
  return SEARCH_MENUS.map((item, index) => ({ item, index }))
    .filter(({ item }) => tokens.every((token) => item.searchText.includes(token)))
    .map(({ item, index }) => {
      const name = normalizeSearch(item.name);
      const rank = name.startsWith(normalized) ? 0 : name.includes(normalized) ? 1 : 2;
      return { item, index, rank };
    })
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .slice(0, MAX_SEARCH_RESULTS)
    .map(({ item }) => item);
}

function isQuickFoodName(description?: string): boolean {
  const name = (description || "").trim();
  if (!name || name.length > 80) return false;
  if (/ฉลากโภชนาการ|nutrition\s*facts|nutrition\s*label/i.test(name)) return false;
  return name !== "ไม่สามารถระบุอาหารจากภาพได้";
}

function quickFoodNamesFrom(description?: string): string[] {
  const raw = (description || "").trim();
  if (!raw) return [];
  return raw
    .split(/\s+\+\s+/)
    .map((part) => part.trim())
    .filter(isQuickFoodName);
}

function mergeQuickFoods(recent: string[]): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const name of [...recent, ...DEFAULT_QUICK_FOODS]) {
    const clean = name.trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    merged.push(clean);
    if (merged.length >= QUICK_FOOD_COUNT) break;
  }
  return merged.length > 0 ? merged : DEFAULT_QUICK_FOODS;
}

export default function CameraComponent({ initialMode = "food", onCapture }: CameraProps) {
  const { submitAnalysis, dismissDraft } = usePendingAnalyses();
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);
  const [mode, setMode] = useState<InputMode>(initialMode);
  const [mealType, setMealType] = useState<"meal" | "snack">("meal");

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const photosRef = useRef<PhotoItem[]>([]);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [photos, setPhotos] = useState<PhotoItem[]>([]);

  const [userDescription, setUserDescription] = useState("");
  const [menuItems, setMenuItems] = useState<MenuDraft[]>([
    { id: INITIAL_MENU_ID, name: "", amount: "" },
  ]);
  const [activeMenuId, setActiveMenuId] = useState(INITIAL_MENU_ID);
  const [textDesc, setTextDesc] = useState("");
  const [quickFoods, setQuickFoods] = useState<string[]>(DEFAULT_QUICK_FOODS);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("กำลังวิเคราะห์...");
  const [errorMessage, setErrorMessage] = useState("");

  const [supportsGetUserMedia] = useState(() => {
    if (typeof window === "undefined") return false;
    const isSecure =
      window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.hostname === "0.0.0.0";
    return isSecure && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  });

  const activePhoto = photos.length > 0 ? photos[photos.length - 1] : null;

  const updatePhotos = useCallback((next: PhotoItem[]) => {
    photosRef.current = next;
    setPhotos(next);
  }, []);

  const clearPhotos = useCallback(() => {
    for (const photo of photosRef.current) URL.revokeObjectURL(photo.url);
    updatePhotos([]);
  }, [updatePhotos]);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const stopCamera = useCallback(() => {
    stopStream();
    setStream(null);
    setIsCameraActive(false);
  }, [stopStream]);

  const startCamera = useCallback(
    async (nextFacing: "user" | "environment" = facingMode) => {
      setErrorMessage("");
      stopStream();
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: nextFacing, width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        streamRef.current = mediaStream;
        setStream(mediaStream);
        setIsCameraActive(true);
      } catch (error) {
        console.error("เปิดกล้องไม่สำเร็จ:", error);
        setErrorMessage("เปิดกล้องในหน้านี้ไม่ได้ ลองใช้ปุ่มแกลเลอรีหรือกล้องของเครื่องแทน");
        cameraInputRef.current?.click();
      }
    },
    [facingMode, stopStream]
  );

  useEffect(() => {
    if (isCameraActive && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
      void videoRef.current.play().catch((error) => console.error("เล่นวิดีโอไม่สำเร็จ:", error));
    }
  }, [isCameraActive, stream]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      for (const photo of photosRef.current) URL.revokeObjectURL(photo.url);
      photosRef.current = [];
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    getMeals()
      .then((meals) => {
        if (cancelled) return;
        const recent: string[] = [];
        const seen = new Set<string>();
        for (const meal of meals) {
          for (const name of quickFoodNamesFrom(meal.description)) {
            const key = name.toLowerCase();
            if (seen.has(key)) continue;
            seen.add(key);
            recent.push(name);
            if (recent.length >= QUICK_FOOD_COUNT) break;
          }
          if (recent.length >= QUICK_FOOD_COUNT) break;
        }
        if (recent.length > 0) setQuickFoods(mergeQuickFoods(recent));
      })
      .catch((error) => {
        console.error("โหลดเมนูล่าสุดไม่สำเร็จ:", error);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const appendFiles = useCallback(
    (files: File[]) => {
      if (files.length === 0) return;
      setErrorMessage("");

      const current = photosRef.current;
      const remaining = MAX_PHOTOS - current.length;
      if (remaining <= 0) {
        setErrorMessage(`เพิ่มรูปได้ไม่เกิน ${MAX_PHOTOS} รูปต่อการวิเคราะห์`);
        return;
      }
      const accepted = files.slice(0, remaining);
      if (files.length > accepted.length) {
        setErrorMessage(
          `เพิ่มรูปได้ไม่เกิน ${MAX_PHOTOS} รูปต่อการวิเคราะห์ (รับเพิ่มอีก ${accepted.length} รูป)`
        );
      }
      const added = accepted.map((file) => ({
        id: nextPhotoId(),
        file,
        url: URL.createObjectURL(file),
      }));
      updatePhotos([...current, ...added]);
    },
    [updatePhotos]
  );

  const resetCapture = () => {
    clearPhotos();
    setUserDescription("");
    stopCamera();
  };

  const switchMode = (nextMode: InputMode) => {
    if (nextMode === mode) return;
    resetCapture();
    setErrorMessage("");
    setMode(nextMode);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const nextIndex = (index + (e.key === "ArrowRight" ? 1 : -1) + MODES.length) % MODES.length;
    const nextMode = MODES[nextIndex].value;
    switchMode(nextMode);
    document.getElementById(`tab-${nextMode}`)?.focus();
  };

  const toggleFacing = () => {
    const nextFacing = facingMode === "user" ? "environment" : "user";
    setFacingMode(nextFacing);
    if (isCameraActive) {
      void startCamera(nextFacing);
    } else if (supportsGetUserMedia) {
      void startCamera(nextFacing);
    } else {
      cameraInputRef.current?.click();
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    if (photosRef.current.length >= MAX_PHOTOS) {
      setErrorMessage(`เพิ่มรูปได้ไม่เกิน ${MAX_PHOTOS} รูปต่อการวิเคราะห์`);
      stopCamera();
      return;
    }
    const { videoWidth, videoHeight } = videoRef.current;
    if (!videoWidth || !videoHeight) return;
    canvasRef.current.width = videoWidth;
    canvasRef.current.height = videoHeight;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) {
      setErrorMessage("ถ่ายภาพไม่สำเร็จ ลองอีกครั้งหรือใช้ปุ่มแกลเลอรี");
      return;
    }
    ctx.drawImage(videoRef.current, 0, 0, videoWidth, videoHeight);
    canvasRef.current.toBlob(
      (blob) => {
        if (!blob) {
          setErrorMessage("ถ่ายภาพไม่สำเร็จ ลองอีกครั้งหรือใช้ปุ่มแกลเลอรี");
          return;
        }
        const file = new File([blob], `capture_${Date.now()}.jpg`, { type: "image/jpeg" });
        appendFiles([file]);
        stopCamera();
      },
      "image/jpeg",
      0.9
    );
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    appendFiles(files);
    stopCamera();
    e.target.value = "";
  };

  const handleRemovePhoto = (id: string) => {
    if (isLoading) return;
    const target = photosRef.current.find((photo) => photo.id === id);
    if (target) URL.revokeObjectURL(target.url);
    updatePhotos(photosRef.current.filter((photo) => photo.id !== id));
    setErrorMessage("");
  };

  const handleMenuItemChange = (id: string, field: "name" | "amount", value: string) => {
    setActiveMenuId(id);
    setMenuItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
    if (field === "name") setShowSearchResults(true);
  };

  const applyMenuName = (id: string, name: string) => {
    setActiveMenuId(id);
    setMenuItems((prev) => prev.map((item) => (item.id === id ? { ...item, name } : item)));
    setShowSearchResults(false);
  };

  const handleAddMenuItem = () => {
    if (isLoading) return;
    if (menuItems.length >= MAX_TEXT_ITEMS) {
      setErrorMessage(`เพิ่มเมนูได้ไม่เกิน ${MAX_TEXT_ITEMS} รายการต่อการวิเคราะห์`);
      return;
    }
    setErrorMessage("");
    const item = createMenuDraft();
    setMenuItems((prev) => [...prev, item]);
    setActiveMenuId(item.id);
    setShowSearchResults(false);
    requestAnimationFrame(() => document.getElementById(`foodName-${item.id}`)?.focus());
  };

  const handleRemoveMenuItem = (id: string) => {
    if (isLoading || menuItems.length <= 1) return;
    const index = menuItems.findIndex((item) => item.id === id);
    const next = menuItems.filter((item) => item.id !== id);
    if (id === activeMenuId) {
      setActiveMenuId(next[Math.min(index, next.length - 1)].id);
    }
    setMenuItems(next);
    setShowSearchResults(false);
    setErrorMessage("");
  };

  const handleCancel = () => {
    setErrorMessage("");
    resetCapture();
  };

  const handleSave = async () => {
    if (isLoading) return;
    setErrorMessage("");
    setIsLoading(true);
    setLoadingText("กำลังประมวลผล...");

    try {
      let request: AnalyzeJobRequest;

      if (mode === "food" || mode === "label") {
        const current = photosRef.current;
        if (current.length === 0) throw new Error("กรุณาถ่ายรูปหรือเลือกรูปก่อนบันทึก");
        const many = current.length > 1;
        const images: string[] = [];
        for (let index = 0; index < current.length; index += 1) {
          setLoadingText(
            many ? `กำลังบีบอัดภาพ ${index + 1}/${current.length}...` : "กำลังบีบอัดภาพ..."
          );
          const compressed = await compressImage(
            current[index].file,
            many ? MULTI_PHOTO_COMPRESS : undefined
          );
          images.push(await blobToBase64(compressed));
        }
        const totalLength = images.reduce((sum, image) => sum + image.length, 0);
        if (totalLength > MAX_TOTAL_BASE64_LENGTH) {
          throw new Error("รูปภาพรวมกันมีขนาดใหญ่เกินไป ลองลดจำนวนรูปหรือเลือกรูปที่เล็กลง");
        }
        if (mode === "food") {
          setLoadingText("กำลังให้ AI วิเคราะห์...");
          request = {
            mode: "food",
            images,
            description: userDescription,
          };
        } else {
          setLoadingText("กำลังอ่านฉลากโภชนาการ...");
          request = {
            mode: "label",
            images,
            description: userDescription,
          };
        }
      } else {
        const items = menuItems
          .map((item) => ({ name: item.name.trim(), amount: item.amount.trim() }))
          .filter((item) => item.name.length > 0);
        if (items.length === 0) throw new Error("กรุณาระบุชื่ออาหารอย่างน้อย 1 เมนู");
        if (items.length > MAX_TEXT_ITEMS) {
          throw new Error(`เพิ่มเมนูได้ไม่เกิน ${MAX_TEXT_ITEMS} รายการต่อการวิเคราะห์`);
        }
        setLoadingText(
          items.length > 1
            ? `กำลังให้ AI คำนวณ ${items.length} เมนู...`
            : "กำลังให้ AI คำนวณแคลอรี่..."
        );
        request = {
          mode: "text",
          items,
          details: textDesc.trim(),
        };
      }

      const saved = await submitAnalysis(request, mealType);
      if (!isMountedRef.current) return;

      resetCapture();
      const freshItem: MenuDraft = { id: INITIAL_MENU_ID, name: "", amount: "" };
      setMenuItems([freshItem]);
      setActiveMenuId(freshItem.id);
      setTextDesc("");
      setShowSearchResults(false);
      const savedNames = quickFoodNamesFrom(saved.description);
      if (savedNames.length > 0) {
        setQuickFoods((prev) => mergeQuickFoods([...savedNames, ...prev]));
      }
      setMealType("meal");
      onCapture?.(saved);
    } catch (error) {
      if (error instanceof PendingAnalysisSubmitError) {
        if (error.dismissDraft && isMountedRef.current) {
          try {
            await dismissDraft(error.draftId);
          } catch (dismissError) {
            console.error("ล้างรายการวิเคราะห์ไม่สำเร็จ:", dismissError);
          }
        }
        if (isMountedRef.current) {
          setErrorMessage(error.message || "เกิดข้อผิดพลาดในการวิเคราะห์ แนะนำให้ลองใหม่ครับ");
        }
        return;
      }
      console.error("บันทึกมื้ออาหารไม่สำเร็จ:", error);
      if (isMountedRef.current) {
        setErrorMessage(
          error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการวิเคราะห์ แนะนำให้ลองใหม่ครับ"
        );
      }
    } finally {
      if (isMountedRef.current) setIsLoading(false);
    }
  };

  const startFromCameraButton = () => {
    setErrorMessage("");
    if (supportsGetUserMedia) {
      void startCamera();
    } else {
      cameraInputRef.current?.click();
    }
  };

  const activeItem = menuItems.find((item) => item.id === activeMenuId) ?? menuItems[0];
  const previewMenu = activeItem ? findMenuByName(activeItem.name) : null;
  const modeLabel = mode === "label" ? "ฉลาก" : mode === "food" ? "อาหาร" : "ข้อความ";
  const hasPhotos = photos.length > 0;
  const remainingPhotos = MAX_PHOTOS - photos.length;
  const stageHint =
    mode === "text"
      ? "พิมพ์ชื่อเมนู · เพิ่มได้หลายเมนูในมื้อเดียว"
      : isCameraActive
        ? mode === "label"
          ? hasPhotos
            ? `ถ่ายเพิ่มได้อีก ${remainingPhotos} รูป`
            : "วางฉลากโภชนาการในกรอบ"
          : hasPhotos
            ? `ถ่ายเพิ่มได้อีก ${remainingPhotos} รูป`
            : "วางจานอาหารให้อยู่ในกรอบ"
        : hasPhotos
          ? photos.length > 1
            ? `${photos.length} รูปพร้อมวิเคราะห์`
            : "ภาพพร้อมวิเคราะห์"
          : mode === "label"
            ? "ถ่ายฉลากโภชนาการหลังซอง"
            : "วางจานอาหารหรืออัปโหลดรูป";

  return (
    <>
      <section className="method" role="tablist" aria-label="วิธีบันทึกอาหาร">
        {MODES.map(({ value, label, icon: Icon }, index) => (
          <button
            key={value}
            id={`tab-${value}`}
            className="mode-tab"
            type="button"
            role="tab"
            aria-selected={mode === value}
            aria-controls={`panel-${value}`}
            tabIndex={mode === value ? 0 : -1}
            onClick={() => switchMode(value)}
            onKeyDown={(e) => handleTabKeyDown(e, index)}
            disabled={isLoading}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </section>

      {errorMessage && (
        <p className="form-error" role="alert">
          <AlertCircle aria-hidden="true" />
          <span>{errorMessage}</span>
        </p>
      )}

      <section className="stage" aria-label="พื้นที่บันทึกอาหาร">
        <div className="stage-head">
          <p className="stage-hint">
            <span className="live-dot" aria-hidden="true" />
            <span>{stageHint}</span>
          </p>
          {mode !== "text" && (
            <button
              className="icon-btn"
              type="button"
              onClick={toggleFacing}
              aria-label="สลับกล้องหน้า-หลัง"
              disabled={isLoading}
            >
              <SwitchCamera />
            </button>
          )}
        </div>

        <div
          key={mode}
          className="stage-panel"
          role="tabpanel"
          id={`panel-${mode}`}
          aria-labelledby={`tab-${mode}`}
        >
          {mode === "text" ? (
            <div className="text-entry">
              <figure
                className="viewfinder menu-preview"
                data-kind="text"
                style={previewMenu ? { background: previewMenu.bg } : undefined}
              >
                <span className="corner corner--tl" aria-hidden="true" />
                <span className="corner corner--tr" aria-hidden="true" />
                <span className="corner corner--bl" aria-hidden="true" />
                <span className="corner corner--br" aria-hidden="true" />
                <MealArt id={previewMenu?.id ?? "other"} className="art" />
              </figure>

              <div className="menu-items">
                {menuItems.map((item, index) => {
                  const itemMenu = findMenuByName(item.name);
                  const itemQuery = normalizeSearch(item.name);
                  const isActive = item.id === activeMenuId;
                  const results =
                    isActive && showSearchResults && itemQuery ? searchMenus(itemQuery) : [];
                  return (
                    <div
                      key={item.id}
                      className={`menu-item${isActive ? " is-active" : ""}`}
                    >
                      <div className="menu-item-head">
                        <span className="menu-item-title">
                          <span
                            className="menu-item-thumb"
                            style={{ background: itemMenu?.bg ?? "var(--color-butter)" }}
                            aria-hidden="true"
                          >
                            <MealArt id={itemMenu?.id ?? "other"} />
                          </span>
                          <span>เมนูที่ {index + 1}</span>
                          {itemMenu && (
                            <span className="menu-item-matched">{itemMenu.name}</span>
                          )}
                        </span>
                        {menuItems.length > 1 && (
                          <button
                            className="menu-item-remove"
                            type="button"
                            aria-label={`ลบเมนูที่ ${index + 1}`}
                            onClick={() => handleRemoveMenuItem(item.id)}
                            disabled={isLoading}
                          >
                            <X aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <label htmlFor={`foodName-${item.id}`}>ชื่ออาหารหรือเมนู *</label>
                      <div className="input-wrap">
                        <Search aria-hidden="true" />
                        <input
                          id={`foodName-${item.id}`}
                          type="text"
                          role="combobox"
                          aria-haspopup="listbox"
                          autoComplete="off"
                          placeholder={
                            index === 0 ? "เช่น ข้าวมันไก่, ลาเต้เย็น" : "เพิ่มเมนู เช่น สลัดอกไก่"
                          }
                          value={item.name}
                          onFocus={() => {
                            setActiveMenuId(item.id);
                            setShowSearchResults(true);
                          }}
                          onChange={(e) => handleMenuItemChange(item.id, "name", e.target.value)}
                          disabled={isLoading}
                          aria-autocomplete="list"
                          aria-expanded={Boolean(
                            isActive && showSearchResults && itemQuery
                          )}
                          aria-controls={
                            isActive && showSearchResults && itemQuery
                              ? `foodSearchResults-${item.id}`
                              : undefined
                          }
                        />
                      </div>

                      {isActive && showSearchResults && itemQuery && (
                        <div
                          id={`foodSearchResults-${item.id}`}
                          className="food-search-panel"
                          role="listbox"
                          aria-label="ผลการค้นหาเมนู"
                        >
                          {results.length > 0 ? (
                            results.map((menu) => (
                              <button
                                key={menu.id}
                                type="button"
                                className="food-suggestion"
                                role="option"
                                aria-selected={
                                  normalizeSearch(item.name) === normalizeSearch(menu.name)
                                }
                                onClick={() => applyMenuName(item.id, menu.name)}
                                disabled={isLoading}
                              >
                                <span
                                  className="food-suggestion-thumb"
                                  style={{ background: menu.bg }}
                                  aria-hidden="true"
                                >
                                  <MealArt id={menu.id} />
                                </span>
                                <span className="food-suggestion-copy">
                                  <span className="food-suggestion-name">{menu.name}</span>
                                  <span className="food-suggestion-sub">{menu.categoryLabel}</span>
                                </span>
                              </button>
                            ))
                          ) : (
                            <p className="food-suggestions-empty" role="status">
                              ไม่พบเมนูในคลัง — พิมพ์ชื่อแล้วกดวิเคราะห์ได้เลย
                            </p>
                          )}
                        </div>
                      )}

                      <label htmlFor={`foodAmount-${item.id}`}>ปริมาณ (ไม่ใส่ก็ได้)</label>
                      <input
                        id={`foodAmount-${item.id}`}
                        className="text-input"
                        type="text"
                        placeholder="เช่น 1 จาน, 2 ชิ้น, 200 กรัม"
                        value={item.amount}
                        onFocus={() => {
                          setActiveMenuId(item.id);
                          setShowSearchResults(false);
                        }}
                        onChange={(e) => handleMenuItemChange(item.id, "amount", e.target.value)}
                        disabled={isLoading}
                      />
                    </div>
                  );
                })}
              </div>

              <button
                className="menu-add"
                type="button"
                onClick={handleAddMenuItem}
                disabled={isLoading || menuItems.length >= MAX_TEXT_ITEMS}
              >
                <Plus aria-hidden="true" />
                <span>
                  {menuItems.length >= MAX_TEXT_ITEMS
                    ? `ครบ ${MAX_TEXT_ITEMS} เมนูแล้ว`
                    : "เพิ่มอีกเมนู"}
                </span>
              </button>
              <p className="menu-count">
                {menuItems.length >= MAX_TEXT_ITEMS
                  ? `สูงสุด ${MAX_TEXT_ITEMS} เมนูต่อการวิเคราะห์`
                  : `เพิ่มได้อีก ${MAX_TEXT_ITEMS - menuItems.length} เมนู · สูงสุด ${MAX_TEXT_ITEMS} เมนูต่อการวิเคราะห์`}
              </p>

              <div className="quick-chips" role="group" aria-label="เมนูล่าสุด">
                {quickFoods.map((food) => (
                  <button
                    key={food}
                    className="chip"
                    type="button"
                    aria-pressed={activeItem?.name === food}
                    onClick={() => activeItem && applyMenuName(activeItem.id, food)}
                    disabled={isLoading}
                  >
                    {food}
                  </button>
                ))}
              </div>

              <details className="detail-more">
                <summary>
                  <MessageSquareText className="detail-icon" aria-hidden="true" />
                  <span>รายละเอียดเพิ่มเติม</span>
                  <span className="detail-hint">ไม่ใส่ก็ได้</span>
                  <ChevronDown className="detail-chevron" aria-hidden="true" />
                </summary>
                <textarea
                  id="foodDetail"
                  placeholder="เช่น ไม่เอาหนัง, เพิ่มข้าว, กินครึ่งเดียว"
                  aria-label="รายละเอียดอาหารเพิ่มเติม"
                  value={textDesc}
                  onChange={(e) => setTextDesc(e.target.value)}
                  disabled={isLoading}
                />
              </details>

              <button
                className="btn btn--primary"
                type="button"
                onClick={handleSave}
                disabled={isLoading}
                aria-busy={isLoading}
              >
                {!isLoading && <Sparkles aria-hidden="true" />}
                <span>{isLoading ? loadingText : "ค้นหาและวิเคราะห์"}</span>
              </button>
            </div>
          ) : (
            <>
              <figure
                className="viewfinder"
                data-kind={mode === "label" ? "label" : "food"}
                data-live={Boolean(hasPhotos || isCameraActive)}
              >
                <span className="corner corner--tl" aria-hidden="true" />
                <span className="corner corner--tr" aria-hidden="true" />
                <span className="corner corner--bl" aria-hidden="true" />
                <span className="corner corner--br" aria-hidden="true" />

                {isCameraActive ? (
                  <video ref={videoRef} autoPlay playsInline muted />
                ) : activePhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="capture-preview" src={activePhoto.url} alt="ภาพที่จะวิเคราะห์" />
                ) : (
                  <MealArt id={mode === "label" ? "fallback-label" : "rice-chicken"} className="art" />
                )}

                {isCameraActive ? (
                  <span className="live-chip">
                    <CameraIcon aria-hidden="true" />
                    {hasPhotos
                      ? `กล้องพร้อม · ถ่ายเพิ่ม ${photos.length}/${MAX_PHOTOS}`
                      : mode === "label"
                        ? "กล้องพร้อม · จัดฉลากในกรอบ"
                        : "กล้องพร้อม · จัดอาหารในกรอบ"}
                  </span>
                ) : hasPhotos ? (
                  <span className="live-chip">
                    <CameraIcon aria-hidden="true" />
                    {photos.length > 1
                      ? `${photos.length} รูปพร้อมวิเคราะห์`
                      : "ภาพพร้อมวิเคราะห์"}
                  </span>
                ) : null}
              </figure>

              {hasPhotos && !isCameraActive && (
                <div className="photo-block">
                  <div
                    className="photo-tray"
                    role="group"
                    aria-label={`รูปที่เลือก ${photos.length} จาก ${MAX_PHOTOS} รูป`}
                  >
                    {photos.map((photo, index) => (
                      <div
                        key={photo.id}
                        className={`photo-thumb${photo.id === activePhoto?.id ? " is-active" : ""}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photo.url} alt={`รูปที่ ${index + 1}`} />
                        <button
                          className="photo-remove"
                          type="button"
                          aria-label={`ลบรูปที่ ${index + 1}`}
                          onClick={() => handleRemovePhoto(photo.id)}
                          disabled={isLoading}
                        >
                          <X aria-hidden="true" />
                        </button>
                      </div>
                    ))}

                    {photos.length < MAX_PHOTOS && (
                      <>
                        <button
                          className="photo-add"
                          type="button"
                          onClick={() => galleryInputRef.current?.click()}
                          disabled={isLoading}
                        >
                          <ImagePlus aria-hidden="true" />
                          <span>{mode === "label" ? "เพิ่มฉลาก" : "เพิ่มรูป"}</span>
                        </button>
                        <button
                          className="photo-add"
                          type="button"
                          onClick={startFromCameraButton}
                          disabled={isLoading}
                        >
                          <CameraIcon aria-hidden="true" />
                          <span>ถ่ายเพิ่ม</span>
                        </button>
                      </>
                    )}
                  </div>
                  <p className="photo-count">
                    {remainingPhotos > 0
                      ? `เพิ่ม${mode === "label" ? "ฉลาก" : "รูป"}ได้อีก ${remainingPhotos} รูป · สูงสุด ${MAX_PHOTOS} รูปต่อการวิเคราะห์`
                      : mode === "label"
                        ? `ครบ ${MAX_PHOTOS} รูปแล้ว · รวมยอดจากทุกฉลาก`
                        : `ครบ ${MAX_PHOTOS} รูปแล้ว · วิเคราะห์เป็นมื้อเดียวกัน`}
                  </p>

                  <details className="detail-more">
                    <summary>
                      <MessageSquareText className="detail-icon" aria-hidden="true" />
                      <span>รายละเอียดเพิ่มเติม</span>
                      <span className="detail-hint">ไม่ใส่ก็ได้</span>
                      <ChevronDown className="detail-chevron" aria-hidden="true" />
                    </summary>
                    <textarea
                      placeholder={
                        mode === "label"
                          ? "เช่น กินครึ่งซอง, 1 กล่องมี 2 ซอง"
                          : "เช่น ไม่เอาหนัง, เพิ่มข้าว, กินครึ่งเดียว"
                      }
                      aria-label={
                        mode === "label" ? "รายละเอียดฉลากเพิ่มเติม" : "รายละเอียดอาหารเพิ่มเติม"
                      }
                      value={userDescription}
                      onChange={(e) => setUserDescription(e.target.value)}
                      disabled={isLoading}
                    />
                  </details>
                </div>
              )}

              {isCameraActive ? (
                <div className="camera-controls">
                  <button
                    className="btn btn--ghost"
                    type="button"
                    onClick={stopCamera}
                    disabled={isLoading}
                  >
                    <X aria-hidden="true" />
                    <span>ปิดกล้อง</span>
                  </button>
                  <button
                    className="btn btn--primary"
                    type="button"
                    onClick={capturePhoto}
                    disabled={isLoading}
                  >
                    <CameraIcon aria-hidden="true" />
                    <span>ถ่ายรูป</span>
                  </button>
                </div>
              ) : hasPhotos ? (
                <div className="stage-actions">
                  <button
                    className="btn btn--ghost"
                    type="button"
                    onClick={handleCancel}
                    disabled={isLoading}
                  >
                    <X aria-hidden="true" />
                    <span>ยกเลิก</span>
                  </button>
                  <button
                    className="btn btn--primary"
                    type="button"
                    onClick={handleSave}
                    aria-busy={isLoading}
                    disabled={isLoading}
                  >
                    {!isLoading && <Check aria-hidden="true" />}
                    <span>{isLoading ? loadingText : "บันทึก & วิเคราะห์"}</span>
                  </button>
                </div>
              ) : (
                <div className="stage-actions">
                  <button
                    className="btn btn--primary"
                    type="button"
                    onClick={startFromCameraButton}
                    disabled={isLoading}
                  >
                    <CameraIcon aria-hidden="true" />
                    <span>{mode === "label" ? "สแกนฉลาก" : "ถ่ายรูป"}</span>
                  </button>
                  <button
                    className="btn btn--ghost"
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    disabled={isLoading}
                  >
                    <ImagePlus aria-hidden="true" />
                    <span>แกลเลอรี</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <canvas ref={canvasRef} className="sr-only" aria-hidden="true" />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileInput}
        hidden
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple={mode !== "text"}
        onChange={handleFileInput}
        hidden
      />

      <div className="type-row" role="group" aria-label="ประเภทมื้อ">
        <button
          className="type-btn"
          type="button"
          aria-pressed={mealType === "meal"}
          data-type="meal"
          onClick={() => setMealType("meal")}
          disabled={isLoading}
        >
          <span className="type-ico" aria-hidden="true">
            <Utensils />
          </span>
          <span className="type-copy">
            <span className="type-name">มื้อหลัก</span>
            <span className="type-sub">อาหาร · ข้าว · เส้น</span>
          </span>
          <Check className="type-check" aria-hidden="true" />
        </button>
        <button
          className="type-btn"
          type="button"
          aria-pressed={mealType === "snack"}
          data-type="snack"
          onClick={() => setMealType("snack")}
          disabled={isLoading}
        >
          <span className="type-ico" aria-hidden="true">
            <Cookie />
          </span>
          <span className="type-copy">
            <span className="type-name">ของว่าง</span>
            <span className="type-sub">เครื่องดื่ม · ขนม</span>
          </span>
          <Check className="type-check" aria-hidden="true" />
        </button>
      </div>

      <span className="sr-only" aria-live="polite">
        โหมด {modeLabel}
      </span>
    </>
  );
}
