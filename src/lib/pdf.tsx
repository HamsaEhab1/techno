import path from "node:path";
import React from "react";
import {
  Document,
  Font,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import { APP_NAME, DISCLAIMER } from "@/lib/constants";
import { formatScore } from "@/lib/utils";

const fontsDir = path.join(process.cwd(), "fonts");

Font.register({
  family: "Cairo",
  src: path.join(fontsDir, "cairo-arabic-400-normal.woff"),
});

Font.register({
  family: "Cairo",
  fontWeight: 700,
  src: path.join(fontsDir, "cairo-arabic-700-normal.woff"),
});

const styles = StyleSheet.create({
  page: {
    fontFamily: "Cairo",
    direction: "rtl",
    fontSize: 11,
    lineHeight: 1.6,
    paddingTop: 36,
    paddingBottom: 72,
    paddingHorizontal: 36,
    color: "#111827",
  },
  header: {
    borderBottomWidth: 2,
    borderBottomColor: "#3A7CA5",
    paddingBottom: 10,
    marginBottom: 14,
  },
  brand: {
    fontSize: 18,
    fontWeight: 700,
    color: "#3A7CA5",
  },
  docTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: "#111827",
    marginTop: 2,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    color: "#374151",
  },
  meta: { fontSize: 11 },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#3A7CA5",
    borderRadius: 4,
    paddingVertical: 7,
    paddingHorizontal: 8,
  },
  th: {
    color: "#ffffff",
    fontWeight: 700,
    fontSize: 10.5,
  },
  colNum: { width: 80, textAlign: "right" },
  colName: { flex: 1, textAlign: "right", paddingRight: 8 },
  colScore: { width: 130, textAlign: "right" },
  row: {
    flexDirection: "row",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  td: { fontSize: 10.5, color: "#1f2937" },
  empty: {
    textAlign: "center",
    marginTop: 28,
    color: "#6b7280",
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 36,
    right: 36,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingTop: 8,
  },
  disclaimer: {
    fontSize: 8.5,
    color: "#6b7280",
    textAlign: "center",
  },
  pageNumber: {
    fontSize: 8.5,
    color: "#9ca3af",
    textAlign: "center",
    marginTop: 4,
  },
});

export type PdfPreference = {
  preferenceNumber: number;
  institution: { name: string; previousMinimumScore: number };
};

function PreferencesDocument({
  fullName,
  dateLabel,
  rows,
}: {
  fullName: string;
  dateLabel: string;
  rows: PdfPreference[];
}) {
  return (
    <Document author={APP_NAME} title="قائمة الرغبات الجامعية">
      <Page size="A4" style={styles.page}>
        <View style={styles.header} fixed>
          <Text style={styles.brand}>{APP_NAME}</Text>
          <Text style={styles.docTitle}>قائمة الرغبات الجامعية</Text>
        </View>

        <View style={styles.metaRow} wrap={false}>
          <Text style={styles.meta}>
            الطالب: {fullName}
          </Text>
          <Text style={styles.meta}>
            التاريخ: {dateLabel}
          </Text>
        </View>

        <View style={styles.tableHeader} wrap={false}>
          <Text style={[styles.colNum, styles.th]}>
            رقم الرغبة
          </Text>
          <Text style={[styles.colName, styles.th]}>
            المؤسسة
          </Text>
          <Text style={[styles.colScore, styles.th]}>
            الحد الأدنى السابق
          </Text>
        </View>

        {rows.length === 0 ? (
          <Text style={styles.empty}>
            لا توجد رغبات مضافة بعد.
          </Text>
        ) : (
          rows.map((row) => (
            <View key={row.preferenceNumber} style={styles.row} wrap={false}>
              <Text style={[styles.colNum, styles.td]}>
                {String(row.preferenceNumber).padStart(2, "0")}
              </Text>
              <Text style={[styles.colName, styles.td]}>
                {row.institution.name}
              </Text>
              <Text style={[styles.colScore, styles.td]}>
                {formatScore(row.institution.previousMinimumScore)}%
              </Text>
            </View>
          ))
        )}

        <View style={styles.footer} fixed>
          <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
          <Text
            style={styles.pageNumber}
            render={({ pageNumber, totalPages }) =>
              `صفحة ${pageNumber} من ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}

export async function generatePreferencesPdf(
  fullName: string,
  preferences: PdfPreference[],
): Promise<Buffer> {
  const dateLabel = new Intl.DateTimeFormat("ar-EG-u-nu-latn", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const rows = [...preferences].sort(
    (a, b) => a.preferenceNumber - b.preferenceNumber,
  );

  const buffer = await renderToBuffer(
    <PreferencesDocument fullName={fullName} dateLabel={dateLabel} rows={rows} />,
  );
  return Buffer.from(buffer);
}
