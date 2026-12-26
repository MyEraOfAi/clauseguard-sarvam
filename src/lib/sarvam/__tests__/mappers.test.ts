import { describe, expect, it } from "vitest";
import {
  mapSarvamAsrToCallTranscript,
  mapSarvamDocToParsedDocument,
  mapSarvamLlmToAuditReport,
} from "@/lib/sarvam/mappers";

describe("Sarvam AI Response Mappers", () => {
  it("maps Sarvam Vision document payload into ParsedDocument", () => {
    const result = mapSarvamDocToParsedDocument(
      {
        document_id: "doc_live_1",
        pages: [
          {
            page_number: 1,
            markdown: "# Sale Agreement",
            tables: [{ title: "Area", headers: ["A"], rows: [["168"]] }],
          },
        ],
      },
      "plot47.pdf"
    );

    expect(result.documentId).toBe("doc_live_1");
    expect(result.fileName).toBe("plot47.pdf");
    expect(result.totalPages).toBe(1);
    expect(result.pages[0].tables[0].rows[0][0]).toBe("168");
  });

  it("maps Sarvam Saaras diarized transcript into CallTranscript", () => {
    const result = mapSarvamAsrToCallTranscript(
      {
        request_id: "call_live_1",
        language_code: "te-IN",
        diarized_transcript: {
          entries: [
            {
              speaker_id: "SPEAKER_00",
              start_time_seconds: 5,
              end_time_seconds: 18,
              transcript: "Zero deduction sir, full 200 sq yds ostundi.",
            },
            {
              speaker_id: "SPEAKER_01",
              start_time_seconds: 19,
              end_time_seconds: 25,
              transcript: "Any hidden charges?",
            },
          ],
        },
      },
      "call.wav"
    );

    expect(result.callId).toBe("call_live_1");
    expect(result.segments).toHaveLength(2);
    expect(result.segments[0].speaker).toBe("broker");
    expect(result.segments[0].highlight).toBe(true);
    expect(result.segments[1].speaker).toBe("buyer");
  });

  it("strips markdown fences and maps Sarvam-M audit JSON with <0.75 confidence", () => {
    const fenced = `\`\`\`json
    {
      "overallRiskScore": 84,
      "summaryEn": "High risk detected.",
      "summaryTe": "తీవ్రమైన రిస్క్.",
      "claims": [
        {
          "id": "c1",
          "claim": "No hidden fee",
          "pdfClause": "Clause 4.5: ₹2,50,000 fee",
          "page": 2,
          "type": "omission",
          "prismConfidence": 0.68,
          "explanationEn": "Needs manual check.",
          "explanationTe": "తనిఖీ అవసరం."
        }
      ]
    }
    \`\`\``;

    const report = mapSarvamLlmToAuditReport(fenced, "doc_1", "call_1");
    expect(report.riskVerdict).toBe("CRITICAL");
    expect(report.claims[0].prismConfidence).toBe(0.68);
    expect(report.certificateHash).toMatch(/^0x[a-f0-9]{64}$/);
  });

  it("throws on malformed Sarvam LLM output", () => {
    expect(() =>
      mapSarvamLlmToAuditReport("{bad json", "doc_1", "call_1")
    ).toThrow();
  });
});
