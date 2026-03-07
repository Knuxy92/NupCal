"use client";

/**
 * Camera — คอมโพเนนต์ถ่ายรูป / อัปโหลดรูปอาหาร / กรอกข้อความ
 *
 * แก้ไขล่าสุด:
 * - รองรับ 3 โหมด: ถ่ายอาหาร, ถ่ายฉลากโภชนาการ, พิมพ์ข้อความ
 */

import { useRef, useState, useCallback, useEffect } from "react";
import {
  Camera as CameraIcon,
  Upload,
  X,
  Check,
  SwitchCamera,
  Loader2,
  ImagePlus,
  MessageSquareText,
  ScanLine,
  Type,
  Utensils,
  Cookie
} from "lucide-react";
import { compressImage, blobToBase64 } from "@/lib/imageUtils";
import { saveMeal } from "@/lib/storage";
import { AI_CONFIG } from "@/lib/config";
import { analyzeFood, analyzeNutritionLabel, analyzeText } from "@/lib/gemini";

interface CameraProps {
  onCapture?: () => void;
}

type InputMode = "food" | "label" | "text";

export default function CameraComponent({ onCapture }: CameraProps) {
  // Mode Selection
  const [mode, setMode] = useState<InputMode>("food");

  // Camera & Image States
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  
  // Text & Loading States
  const [userDescription, setUserDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("กำลังบันทึก...");
  
  // Text Mode States
  const [textName, setTextName] = useState("");
  const [textAmount, setTextAmount] = useState("");
  const [textDesc, setTextDesc] = useState("");
  
  // Meal Type Selection
  const [mealType, setMealType] = useState<"meal" | "snack">("meal");

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [supportsGetUserMedia, setSupportsGetUserMedia] = useState(false);

  useEffect(() => {
    const isSecure =
      window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" || 
      window.location.hostname === "0.0.0.0";
    const hasMediaDevices = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    setSupportsGetUserMedia(isSecure && hasMediaDevices);
  }, []);

  const startCamera = useCallback(async () => {
    try {
      if (stream) stream.getTracks().forEach((track) => track.stop());
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      setStream(mediaStream);
      setIsCameraActive(true);
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
    } catch {
      cameraInputRef.current?.click();
    }
  }, [facingMode, stream]);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setIsCameraActive(false);
  }, [stream]);

  const toggleCamera = () => setFacingMode((prev) => (prev === "user" ? "environment" : "user"));

  // Start camera when switching back to a camera mode if it was active
  useEffect(() => {
    if (mode === "text") {
      stopCamera();
    } else if (isCameraActive) {
      startCamera();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, facingMode]);

  useEffect(() => {
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const { videoWidth, videoHeight } = videoRef.current;
    canvasRef.current.width = videoWidth;
    canvasRef.current.height = videoHeight;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0, videoWidth, videoHeight);
    canvasRef.current.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `capture_${Date.now()}.jpg`, { type: "image/jpeg" });
        setCapturedFile(file);
        setPreviewUrl(URL.createObjectURL(blob));
        stopCamera();
      },
      "image/jpeg",
      0.9
    );
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCapturedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    stopCamera();
    e.target.value = "";
  };

  const handleSave = async () => {
    setIsLoading(true);
    setLoadingText("กำลังประมวลผล...");

    try {
      let finalData = undefined;
      let finalBase64 = "";

      // ถ้าเป็นโหมดที่มีรูป
      if (mode === "food" || mode === "label") {
        if (!capturedFile) throw new Error("ไม่พบรูปภาพ");
        setLoadingText("กำลังบีบอัดภาพ...");
        const compressed = await compressImage(capturedFile);
        finalBase64 = await blobToBase64(compressed);

        if (AI_CONFIG.apiKey) {
          setLoadingText("กำลังให้ AI วิเคราะห์...");
          if (mode === "food") {
            finalData = await analyzeFood(finalBase64, userDescription);
          } else {
            finalData = await analyzeNutritionLabel(finalBase64);
          }
        } else {
          finalData = { description: userDescription || "กำลังรอการตั้งค่า AI", calories: 0, protein: 0, carbs: 0, fat: 0 };
        }
      } 
      // ถ้าเป็นโหมดคำบรรยาย
      else if (mode === "text") {
        if (!textName.trim()) throw new Error("กรุณาระบุชื่ออาหาร");
        finalBase64 = ""; // ส่ง String ว่างไป
        if (AI_CONFIG.apiKey) {
          setLoadingText("กำลังให้ AI คำนวณแคลอรี่...");
          finalData = await analyzeText(textName, textAmount, textDesc);
        } else {
          finalData = { description: textName, calories: 0, protein: 0, carbs: 0, fat: 0 };
        }
      }

      setLoadingText("กำลังบันทึกข้อมูล...");
      await saveMeal(finalBase64, { ...finalData, type: mealType });

      // สำเร็จ! รีเซ็ตค่า
      setPreviewUrl(null);
      setCapturedFile(null);
      setUserDescription("");
      setTextName("");
      setTextAmount("");
      setTextDesc("");
      setMealType("meal");
      onCapture?.();
    } catch (error) {
      console.error("บันทึกล้มเหลว:", error);
      alert(error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการวิเคราะห์ แนะนำให้ลองใหม่ครับ");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    setCapturedFile(null);
    setUserDescription("");
    setMealType("meal");
  };

  // ---------------- Render ----------------

  const renderTabs = () => (
    <div className="flex w-full max-w-md bg-card border border-border rounded-xl p-1 mb-4 gap-1">
      <button 
        onClick={() => { setMode("food"); handleCancel(); }}
        className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium rounded-lg transition-all ${mode === "food" ? "bg-accent text-black shadow-sm" : "text-muted hover:text-foreground hover:bg-white/5"}`}
      >
        <Utensils size={14} /> อาหาร
      </button>
      <button 
        onClick={() => { setMode("label"); handleCancel(); }}
        className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium rounded-lg transition-all ${mode === "label" ? "bg-accent text-black shadow-sm" : "text-muted hover:text-foreground hover:bg-white/5"}`}
      >
        <ScanLine size={14} /> ฉลาก
      </button>
      <button 
        onClick={() => { setMode("text"); handleCancel(); }}
        className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium rounded-lg transition-all ${mode === "text" ? "bg-accent text-black shadow-sm" : "text-muted hover:text-foreground hover:bg-white/5"}`}
      >
        <Type size={14} /> พิมพ์
      </button>
    </div>
  );

  const renderTypeSelector = () => (
    <div className="flex w-full max-w-md bg-card border border-border rounded-xl p-1 mb-3 gap-1 animate-fade-in mt-4">
      <button 
        onClick={() => setMealType("meal")}
        className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium rounded-lg transition-all ${mealType === "meal" ? "bg-accent/20 text-accent border border-accent/30 shadow-sm" : "text-muted hover:text-foreground hover:bg-white/5"}`}
      >
        <Utensils size={14} /> มื้อหลัก
      </button>
      <button 
        onClick={() => setMealType("snack")}
        className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium rounded-lg transition-all ${mealType === "snack" ? "bg-amber-500/20 text-amber-500 border border-amber-500/30 shadow-sm" : "text-muted hover:text-foreground hover:bg-white/5"}`}
      >
        <Cookie size={14} /> ของว่าง/ขนม
      </button>
    </div>
  );

  const renderTextMode = () => (
    <div className="w-full max-w-md flex flex-col gap-4 animate-fade-in">
      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 text-xs text-yellow-500/90 leading-relaxed">
        <strong>คำเตือน:</strong> การประเมินแคลอรี่จากข้อความอาจมีความคลาดเคลื่อนสูงกว่าการถ่ายรูปอาหารจริง เนื่องจาก AI ต้องคาดเดาจากปริมาณที่ระบุเผื่อไว้
      </div>
      <div className="flex flex-col gap-3">
        <div>
          <label className="text-xs font-medium text-muted pl-1 mb-1 block">ชื่ออาหาร *</label>
          <input 
            type="text" 
            placeholder="เช่น ข้าวมันไก่ พิเศษ" 
            value={textName}
            onChange={(e) => setTextName(e.target.value)}
            className="w-full rounded-xl border border-border bg-background py-3 px-4 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-all"
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted pl-1 mb-1 block">ปริมาณ (ใส่หรือไม่ก็ได้)</label>
          <input 
            type="text" 
            placeholder="เช่น 1 จาน, 2 ชิ้น, 200 กรัม" 
            value={textAmount}
            onChange={(e) => setTextAmount(e.target.value)}
            className="w-full rounded-xl border border-border bg-background py-3 px-4 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-all"
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted pl-1 mb-1 block">รายละเอียดเพิ่มเติม (ใส่หรือไม่ก็ได้)</label>
          <textarea 
            placeholder="เช่น ไม่เอาหนัง, เพิ่มข้าว, กินครึ่งเดียว" 
            value={textDesc}
            onChange={(e) => setTextDesc(e.target.value)}
            className="w-full rounded-xl border border-border bg-background py-3 px-4 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-all resize-none h-24"
            disabled={isLoading}
          />
        </div>
      </div>

      {renderTypeSelector()}

      <button
        onClick={handleSave}
        disabled={isLoading || !textName.trim()}
        className="w-full flex mt-2 items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-bold text-black transition-all hover:brightness-110 disabled:opacity-50"
      >
        {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
        {isLoading ? loadingText : "บันทึกและให้ AI ประเมิน"}
      </button>
    </div>
  );

  const renderCameraMode = () => (
    <>
      <canvas ref={canvasRef} className="hidden" />
      <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileInput} className="hidden" />
      <input ref={galleryInputRef} type="file" accept="image/*" onChange={handleFileInput} className="hidden" />

      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card">
        {previewUrl && (
          <div className="animate-fade-in relative aspect-[4/3] w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt="ตัวอย่างรูป" className="h-full w-full object-cover" />
          </div>
        )}

        {isCameraActive && !previewUrl && (
          <div className="relative aspect-[4/3] w-full bg-black">
            <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
            <button onClick={toggleCamera} className="absolute right-3 top-3 rounded-full bg-black/40 p-2 text-white backdrop-blur-sm transition-transform hover:scale-110"><SwitchCamera size={20} /></button>
            {mode === "label" && (
               <div className="absolute inset-x-8 inset-y-8 border-2 border-dashed border-accent/70 rounded-xl pointer-events-none flex items-center justify-center">
                  <p className="bg-black/60 text-white text-xs px-3 py-1.5 rounded-full font-medium shadow-lg backdrop-blur-sm">จัดฉลากให้อยู่ในกรอบ</p>
               </div>
            )}
          </div>
        )}

        {!isCameraActive && !previewUrl && (
          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-4 p-8">
            <div className="rounded-full bg-accent/10 p-6">
              {mode === "label" ? <ScanLine size={40} className="text-accent" /> : <CameraIcon size={40} className="text-accent" />}
            </div>
            <p className="text-center text-sm text-muted">
              {mode === "label" ? "ถ่ายรูปตารางโภชนาการหลังซองบรรจุภัณฑ์" : "ถ่ายรูปอาหารหรืออัปโหลดจากแกลเลอรี"}
            </p>
          </div>
        )}
      </div>

      {previewUrl && mode === "food" && (
        <div className="w-full max-w-md animate-fade-in mt-4">
             <div className="relative">
                 <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                     <MessageSquareText size={16} className="text-muted" />
                 </div>
                 <input
                     type="text"
                     placeholder="ระบุเพิ่มเติม เช่น ข้าวมันไก่ ไม่เอาหนัง"
                     value={userDescription}
                     onChange={(e) => setUserDescription(e.target.value)}
                     className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-all duration-200"
                     disabled={isLoading}
                 />
             </div>
        </div>
      )}

      {renderTypeSelector()}

      <div className="flex w-full max-w-md gap-3 mt-1">
        {previewUrl ? (
          <>
            <button onClick={handleCancel} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card py-3 text-sm font-medium text-foreground transition-colors hover:bg-card-hover">
              <X size={18} /> ยกเลิก
            </button>
            <button onClick={handleSave} disabled={isLoading} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-bold text-black transition-all hover:brightness-110 disabled:opacity-50">
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
              {isLoading ? <span className="text-xs">{loadingText}</span> : "บันทึก"}
            </button>
          </>
        ) : isCameraActive ? (
          <>
            <button onClick={stopCamera} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card py-3 text-sm font-medium text-foreground transition-colors hover:bg-card-hover">
              <X size={18} /> ปิดกล้อง
            </button>
            <button onClick={capturePhoto} className="animate-pulse-glow flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-bold text-black transition-all hover:brightness-110">
              <CameraIcon size={18} /> ถ่ายรูป
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => {
                if (supportsGetUserMedia) startCamera();
                else cameraInputRef.current?.click();
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-bold text-black transition-all hover:brightness-110"
            >
              <CameraIcon size={18} /> ถ่ายรูป
            </button>
            <button onClick={() => galleryInputRef.current?.click()} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card py-3 text-sm font-medium text-foreground transition-colors hover:bg-card-hover">
              <ImagePlus size={18} /> แกลเลอรี
            </button>
          </>
        )}
      </div>
    </>
  );

  return (
    <div className="flex flex-col items-center w-full">
      {renderTabs()}
      {mode === "text" ? renderTextMode() : renderCameraMode()}
    </div>
  );
}
