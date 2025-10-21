import { NextResponse } from "next/server";
import { getAllAudioUrls } from "google-tts-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_CHARACTERS = 5000;

type TTSRequestBody = {
  text?: string;
  language?: string;
};

export async function POST(request: Request) {
  let payload: TTSRequestBody;

  try {
    payload = await request.json();
  } catch (error) {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const text = payload.text?.trim();
  const language = payload.language?.trim();

  if (!text) {
    return NextResponse.json({ error: "Text is required." }, { status: 400 });
  }

  if (!language) {
    return NextResponse.json({ error: "Language code is required." }, { status: 400 });
  }

  if (text.length > MAX_CHARACTERS) {
    return NextResponse.json(
      { error: `Text is too long (${text.length} characters). Limit to ${MAX_CHARACTERS} characters.` },
      { status: 400 }
    );
  }

  try {
    const segments = getAllAudioUrls(text, {
      lang: language,
      slow: false,
      host: "https://translate.google.com"
    });

    if (!segments.length) {
      throw new Error("No audio segments generated.");
    }

    const buffers: Buffer[] = [];

    for (const segment of segments) {
      const response = await fetch(segment.url);
      if (!response.ok) {
        throw new Error(`Failed to fetch audio segment (${response.status}).`);
      }

      const arrayBuffer = await response.arrayBuffer();
      buffers.push(Buffer.from(arrayBuffer));
    }

    const audioBuffer = Buffer.concat(buffers);

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(audioBuffer.length),
        "Content-Disposition": `attachment; filename="polyglot-${Date.now()}.mp3"`,
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    console.error("TTS generation failed", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "An unexpected error occurred while generating audio."
      },
      { status: 500 }
    );
  }
}
