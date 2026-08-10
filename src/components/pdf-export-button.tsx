"use client";

import { useState } from "react";
import { FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast";
import { API } from "@/lib/constants";

export function PDFExportButton() {
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  async function handleExport() {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch(API.exportPdf, { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        toast.error(data?.error ?? "تعذر إنشاء ملف PDF. حاول مرة أخرى.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "raghebati-preferences.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("تم تصدير قائمتك كملف PDF بنجاح.");
    } catch {
      toast.error("تعذر إنشاء ملف PDF. تحقق من اتصالك وحاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      loading={loading}
      disabled={loading}
    >
      <FileDown className="h-4 w-4" aria-hidden="true" />
      {loading ? "جارٍ التصدير..." : "تصدير PDF"}
    </Button>
  );
}
