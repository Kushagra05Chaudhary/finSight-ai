/**
 * FinSight AI — ExportReportButtons Component
 * Handles CSV and Excel downloads via reportService.
 */

import { useState } from "react"
import { Download, FileSpreadsheet, FileText } from "lucide-react"
import { reportService } from "../../services/reportService"

export default function ExportReportButtons({ params = {} }) {
  const [downloadingCsv, setDownloadingCsv] = useState(false)
  const [downloadingXlsx, setDownloadingXlsx] = useState(false)

  const triggerDownload = async (format) => {
    try {
      if (format === "csv") setDownloadingCsv(true)
      else setDownloadingXlsx(true)

      const res = await reportService.getExportBlob(params, format)
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", `FinSight_Report.${format}`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      console.error("Export download error", err)
    } finally {
      setDownloadingCsv(false)
      setDownloadingXlsx(false)
    }
  }

  return (
    <div style={{ display: "flex", gap: "var(--space-2)" }}>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => triggerDownload("csv")}
        disabled={downloadingCsv}
      >
        <FileText size={15} color="var(--color-brand-accent-light)" />
        {downloadingCsv ? "Exporting…" : "Export CSV"}
      </button>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => triggerDownload("xlsx")}
        disabled={downloadingXlsx}
      >
        <FileSpreadsheet size={15} color="var(--color-brand-primary-light)" />
        {downloadingXlsx ? "Exporting…" : "Export Excel"}
      </button>
    </div>
  )
}
