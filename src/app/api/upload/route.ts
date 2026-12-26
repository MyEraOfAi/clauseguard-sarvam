import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_DOC_EXT = /\.(pdf|png|jpe?g)$/i;
const ALLOWED_AUDIO_EXT = /\.(mp3|wav|m4a|webm)$/i;
const BUCKET = "clauseguard-private";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        {
          error: "Supabase is not configured on the server.",
          code: "SUPABASE_NOT_CONFIGURED",
          retryable: false,
        },
        { status: 500 }
      );
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication required", code: "UNAUTHORIZED", retryable: false },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const docFile = formData.get("file");
    const audioFile = formData.get("audio");

    if (!(docFile instanceof File) || !(audioFile instanceof File)) {
      return NextResponse.json(
        {
          error: "Both contract 'file' and call 'audio' are required.",
          code: "BAD_REQUEST",
          retryable: false,
        },
        { status: 400 }
      );
    }

    if (!ALLOWED_DOC_EXT.test(docFile.name) || docFile.size > MAX_BYTES) {
      return NextResponse.json(
        {
          error: "Contract must be .pdf/.png/.jpg and <= 10 MB.",
          code: "INVALID_DOCUMENT",
          retryable: false,
        },
        { status: 400 }
      );
    }

    if (!ALLOWED_AUDIO_EXT.test(audioFile.name) || audioFile.size > MAX_BYTES) {
      return NextResponse.json(
        {
          error: "Audio must be .mp3/.wav/.m4a/.webm and <= 10 MB.",
          code: "INVALID_AUDIO",
          retryable: false,
        },
        { status: 400 }
      );
    }

    const auditId = randomUUID();
    const docPath = `${user.id}/${auditId}/${docFile.name}`;
    const audioPath = `${user.id}/${auditId}/${audioFile.name}`;

    const [docUpload, audioUpload] = await Promise.all([
      supabase.storage
        .from(BUCKET)
        .upload(docPath, Buffer.from(await docFile.arrayBuffer()), {
          contentType: docFile.type || "application/pdf",
          upsert: false,
        }),
      supabase.storage
        .from(BUCKET)
        .upload(audioPath, Buffer.from(await audioFile.arrayBuffer()), {
          contentType: audioFile.type || "audio/wav",
          upsert: false,
        }),
    ]);

    if (docUpload.error || audioUpload.error) {
      return NextResponse.json(
        {
          error:
            docUpload.error?.message ??
            audioUpload.error?.message ??
            "Storage upload failed",
          code: "STORAGE_UPLOAD_FAILED",
          retryable: true,
        },
        { status: 500 }
      );
    }

    const [docSigned, audioSigned] = await Promise.all([
      supabase.storage.from(BUCKET).createSignedUrl(docPath, 3600),
      supabase.storage.from(BUCKET).createSignedUrl(audioPath, 3600),
    ]);

    return NextResponse.json(
      {
        auditId,
        docStoragePath: docPath,
        audioStoragePath: audioPath,
        docSignedUrl: docSigned.data?.signedUrl ?? null,
        audioSignedUrl: audioSigned.data?.signedUrl ?? null,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json(
      { error: message, code: "UPLOAD_ERROR", retryable: true },
      { status: 500 }
    );
  }
}
