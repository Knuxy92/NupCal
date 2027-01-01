import type { Metadata } from "next";
import { MoneyProvider } from "@/components/money/MoneyProvider";

export const metadata: Metadata = {
  title: "Pennora — วางแผนและจัดการเงิน",
  description: "บันทึกรายรับรายจ่าย กระเป๋าเงิน งบประมาณ และรายการอัตโนมัติ ข้อมูลเก็บในเครื่องนี้",
};

export default function PennoraLayout({ children }: { children: React.ReactNode }) {
  return <MoneyProvider>{children}</MoneyProvider>;
}
