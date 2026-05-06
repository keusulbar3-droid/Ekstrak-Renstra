import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface RenstraData {
  tujuanStrategis: string;
  tujuanOperasional: string;
  sasaranStrategis: { no: string | number; content: string }[];
  ikuSasaranOPD: { no: string | number; indicator: string; targetYear: string | number }[];
  programStrategis: { no: string | number; content: string }[];
  programOperasional: { no: string | number; content: string }[];
  ikuProgramOPD: { no: string | number; indicator: string; targetYear: string | number }[];
  kegiatanUtama: { no: string | number; content: string }[];
  subKegiatanUtama: { no: string | number; content: string }[];
  keluaranSubKegiatan: { no: string | number; content: string; targetYear: string | number }[];

  // Hierarchical visualization fields
  strategicHierarchy: {
    no: string | number;
    content: string;
    indicators: { indicator: string; targetYear: string | number }[];
    programs: {
      no: string | number;
      content: string;
      indicators: { indicator: string; targetYear: string | number }[];
    }[];
  }[];

  operationalHierarchy: {
    programNo: string | number;
    programContent: string;
    kegiatan: {
      kegiatanNo: string | number;
      kegiatanContent: string;
      subKegiatan: {
        subNo: string | number;
        subContent: string;
        outputs: { content: string; targetYear: string | number }[];
      }[];
    }[];
  }[];
}

export async function extractRenstraData(fileBase64: string, mimeType: string): Promise<RenstraData> {
  const currentYear = new Date().getFullYear();
  const prompt = `
    You are a Senior Strategic Data Auditor. Your task is to perform an ABSOLUTE, EXHAUSTIVE, and CODE-BASED extraction of the strategic and operational data from this Renstra (Strategic Plan) document. 

    DIAGNOSTIC MANDATE (CRITICAL):
    The user reported that Sub-Activities (Sub Kegiatan) are missing across DIFFERENT programs. 
    1. DO NOT focus on just one program. You MUST extract data for EVERY program (usually 10-15 programs).
    2. Example to watch for: Program "Penunjang Urusan Pemerintahan Daerah Provinsi" has Activities like "Administrasi Keuangan" and "Administrasi Barang Milik Daerah". These Activities have MANY sub-activities (e.g., "Penyusunan Perencanaan...", "Pengamanan Barang...", etc.). YOU MUST EXTRACT EVERY ONE.

    HIERARCHY SOURCE OF TRUTH:
    Look for tables titled "Rencana Program, Kegiatan dan Sub Kegiatan" or "Tabel 4.3" (or similar). These tables span MANY pages. You MUST scan every page until the table ends.

    EXTRACTION RULES:
    1. Numerical Codes: Use the full codes (e.g., 1.01, 1.01.01, 1.01.01.2.01) to distinguish between Program, Activity, and Sub-Activity.
    2. Comprehensive List: If a table row contains a name and an indicator/target, it is likely a Sub-Activity. Add it to the list.
    3. Language: ALL output must be in INDONESIAN.
    4. Target Year: Extract targets specifically for the year ${currentYear}.

    SPECIFIC FIELDS:
    - tujuanStrategis: Bab III / Section 3.1.
    - sasaranStrategis: Bab III / Section 3.2.
    - kegiatanUtama & subKegiatanUtama: FLAT arrays containing EVERY unique activity and sub-activity found in the entire document.
    - keluaranSubKegiatan: This field is CRITICAL. For EVERY single sub-activity row in the tables (like Tabel 4.3), you MUST extract:
      1. Its numerical code (e.g., 4.02.01.1.01.0001) from the first column.
      2. The text from the "Indikator" column (second column) — this is the "Keluaran/Hasil".
      3. Its specific target for ${currentYear} from the correct year column.
      - DO NOT SKIP ANY ROWS. If there are 100 sub-activity rows in the PDF table, there must be 100 entries here.
    - operationalHierarchy: The full structure. Every Program -> Child Kegiatan -> EVERY Child Sub-Kegiatan with its Output (Indikator) and Target for ${currentYear}.

    CRITICAL QUALITY CONTROL:
    - ZERO DATA LOSS: Your response must be an exhaustive catalog. If the PDF lists 50 sub-activities, your JSON MUST contain all 50 in 'subKegiatanUtama' AND all 50 in 'keluaranSubKegiatan'.
    - VERBATIM names: Do not summarize. Use exact names from the document.

    Return ONLY a valid JSON object following the provided schema.
    
    JSON SCHEMA:
    {
      "tujuanStrategis": "string",
      "tujuanOperasional": "string",
      "sasaranStrategis": [{ "no": "string|number", "content": "string" }],
      "ikuSasaranOPD": [{ "no": "string|number", "indicator": "string", "targetYear": "string|number" }],
      "programStrategis": [{ "no": "string|number", "content": "string" }],
      "programOperasional": [{ "no": "string|number", "content": "string" }],
      "ikuProgramOPD": [{ "no": "string|number", "indicator": "string", "targetYear": "string|number" }],
      "kegiatanUtama": [{ "no": "string|number", "content": "string" }],
      "subKegiatanUtama": [{ "no": "string|number", "content": "string" }],
      "keluaranSubKegiatan": [{ "no": "string|number", "content": "string", "targetYear": "string|number" }],
      "strategicHierarchy": [{
        "no": "string|number",
        "content": "string",
        "indicators": [{ "indicator": "string", "targetYear": "string|number" }],
        "programs": [{
          "no": "string|number",
          "content": "string",
          "indicators": [{ "indicator": "string", "targetYear": "string|number" }]
        }]
      }],
      "operationalHierarchy": [{
        "programNo": "string|number",
        "programContent": "string",
        "kegiatan": [{
          "kegiatanNo": "string|number",
          "kegiatanContent": "string",
          "subKegiatan": [{
            "subNo": "string|number",
            "subContent": "string",
            "outputs": [{ "content": "string", "targetYear": "string|number" }]
          }]
        }]
      }]
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              data: fileBase64,
              mimeType: mimeType,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          tujuanStrategis: { type: Type.STRING },
          tujuanOperasional: { type: Type.STRING },
          sasaranStrategis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                no: { type: Type.STRING },
                content: { type: Type.STRING },
              },
              required: ["no", "content"],
            },
          },
          ikuSasaranOPD: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                no: { type: Type.STRING },
                indicator: { type: Type.STRING },
                targetYear: { type: Type.STRING },
              },
              required: ["no", "indicator", "targetYear"],
            },
          },
          programStrategis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                no: { type: Type.STRING },
                content: { type: Type.STRING },
              },
              required: ["no", "content"],
            },
          },
          programOperasional: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                no: { type: Type.STRING },
                content: { type: Type.STRING },
              },
              required: ["no", "content"],
            },
          },
          ikuProgramOPD: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                no: { type: Type.STRING },
                indicator: { type: Type.STRING },
                targetYear: { type: Type.STRING },
              },
              required: ["no", "indicator", "targetYear"],
            },
          },
          kegiatanUtama: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                no: { type: Type.STRING },
                content: { type: Type.STRING },
              },
              required: ["no", "content"],
            },
          },
          subKegiatanUtama: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                no: { type: Type.STRING },
                content: { type: Type.STRING },
              },
              required: ["no", "content"],
            },
          },
          keluaranSubKegiatan: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                no: { type: Type.STRING },
                content: { type: Type.STRING },
                targetYear: { type: Type.STRING },
              },
              required: ["no", "content", "targetYear"],
            },
          },
          strategicHierarchy: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                no: { type: Type.STRING },
                content: { type: Type.STRING },
                indicators: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      indicator: { type: Type.STRING },
                      targetYear: { type: Type.STRING },
                    },
                    required: ["indicator", "targetYear"],
                  },
                },
                programs: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      no: { type: Type.STRING },
                      content: { type: Type.STRING },
                      indicators: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            indicator: { type: Type.STRING },
                            targetYear: { type: Type.STRING },
                          },
                          required: ["indicator", "targetYear"],
                        },
                      },
                    },
                    required: ["no", "content", "indicators"],
                  },
                },
              },
              required: ["no", "content", "indicators", "programs"],
            },
          },
          operationalHierarchy: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                programNo: { type: Type.STRING },
                programContent: { type: Type.STRING },
                kegiatan: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      kegiatanNo: { type: Type.STRING },
                      kegiatanContent: { type: Type.STRING },
                      subKegiatan: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            subNo: { type: Type.STRING },
                            subContent: { type: Type.STRING },
                            outputs: {
                              type: Type.ARRAY,
                              items: {
                                type: Type.OBJECT,
                                properties: {
                                  content: { type: Type.STRING },
                                  targetYear: { type: Type.STRING },
                                },
                                required: ["content", "targetYear"],
                              },
                            },
                          },
                          required: ["subNo", "subContent", "outputs"],
                        },
                      },
                    },
                    required: ["kegiatanNo", "kegiatanContent", "subKegiatan"],
                  },
                },
              },
              required: ["programNo", "programContent", "kegiatan"],
            },
          },
        },
        required: [
          "sasaranStrategis",
          "ikuSasaranOPD",
          "programStrategis",
          "ikuProgramOPD",
          "tujuanStrategis",
          "tujuanOperasional",
          "programOperasional",
          "kegiatanUtama",
          "subKegiatanUtama",
          "keluaranSubKegiatan",
          "strategicHierarchy",
          "operationalHierarchy"
        ],
      },
    },
  });

  if (!response.text) {
    throw new Error("No data extracted from the document.");
  }

  return JSON.parse(response.text);
}
