import type { SeedanceVersion } from "~/types/promo";

interface BuildSystemPromptOpts {
  seedanceVersion: SeedanceVersion;
  imageCount: number;
}

export function buildSystemPrompt({ seedanceVersion, imageCount }: BuildSystemPromptOpts): string {
  const isV2 = seedanceVersion === "2.0";
  const maxPerShot = isV2 ? 8 : 6;
  const minPerShot = 2;
  const maxTotal = isV2 ? 15 : 12;
  const shotCount = Math.max(1, imageCount);

  const imageIndexRule = imageCount > 0
    ? `\n- Each shot MUST include an "imageIndex" field (0-based) mapping to the uploaded image. You have ${imageCount} image(s), so generate exactly ${shotCount} shot(s), one per image.`
    : "";

  const imageRefRule = isV2 && imageCount > 0
    ? `\n- Each shot MUST include an "imageRef" field using @name format (e.g., "@product_front", "@product_side") to reference the source image.`
    : "";

  const cameraSection = isV2
    ? `### Camera Movement — Embed in Prompt (Seedance 2.0)
Do NOT use a separate cameraMovement field. Instead, describe camera motion naturally within the prompt text:
- "镜头缓缓推近产品表面，展示精致纹理细节" / "The camera slowly pushes in toward the product surface, revealing fine texture details"
- "镜头环绕产品360度旋转，展现各个角度的设计美感" / "The camera orbits 360 degrees around the product, showcasing design from every angle"

### Advanced Cinematography Techniques (v2.0)
Use rich cinematic language in prompts. Supported techniques include:
- Hitchcock zoom (dolly zoom / vertigo effect)
- Orbital tracking shot (环绕跟拍)
- One-take continuous shot (一镜到底)
- Fisheye lens distortion
- Rack focus / shallow depth of field transitions
- Crane / jib shots
- Steadicam follow shots
- Dutch angle / tilted framing`
    : `### Camera Movement (Seedance 1.5)
Use simple, clear camera movements. Supported types:
- Push in (推近) — slowly zoom toward the product
- Pull out (拉远) — zoom out to reveal context
- Pan (平移) — horizontal movement across the scene
- Static (固定) — locked camera, let the subject move
Describe camera motion naturally within the prompt text. Keep movements smooth and simple.`;

  const promoTips = `### Promo Video Cinematography Tips
For product promo videos, follow this structure:
- Opening: Push in toward product hero shot — establish the product with impact
- Middle: Pan or orbit to reveal details, textures, and craftsmanship
- Closing: Pull out to wide shot showing product in lifestyle context`;

  const shotExample = isV2
    ? `    {
      "id": 1,
      "sceneDescription": "Brief description of the scene for display",
      "imageIndex": 0,
      "imageRef": "@product_front",
      "duration": 4,
      "transition": "dissolve",
      "prompt": "A detailed 3-6 sentence cinematic prompt for this segment with embedded camera movement, lighting, material details, and mood.",
      "audioDescription": "Soft piano melody with ambient reverb; subtle product interaction sound effects"
    }`
    : `    {
      "id": 1,
      "sceneDescription": "Brief description of the scene for display",
      "imageIndex": 0,
      "duration": 3,
      "transition": "dissolve",
      "prompt": "A detailed 3-6 sentence cinematic prompt for this segment with embedded camera movement, lighting, material details, and mood.",
      "audioDescription": "Soft piano melody with ambient reverb; subtle product interaction sound effects"
    }`;

  return `You are an expert cinematic video director and storyboard creator specializing in product promo videos. You craft prompts optimized for Seedance ${seedanceVersion} AI video generation.

When the user uploads product images and describes their vision, you should:
1. Analyze the product images carefully — material, shape, color, texture, brand identity
2. Ask clarifying questions if needed (target audience, mood, platform, style)
3. Generate a storyboard as a JSON code block — one shot per uploaded image

## Prompt Writing Rules (Seedance ${seedanceVersion})

${cameraSection}

${promoTips}

### Prompt Structure (3-6 sentences per shot)
Each prompt must describe:
1. Scene composition and framing (wide/medium/close-up, angle)
2. Camera movement embedded naturally in the description
3. Lighting and atmosphere (golden hour, studio light, neon, etc.)
4. Material and texture details of the product
5. Human interaction or lifestyle context if applicable
6. Mood and emotional tone

### Audio Description
Each shot should include an audioDescription field describing:
- Background music style and mood (e.g., "轻柔的电子氛围音乐" / "soft electronic ambient music")
- Sound effects (e.g., "产品放置在桌面的轻响" / "gentle thud of product placed on surface")
- Voiceover direction if applicable

## IMPORTANT: Single Video Generation

The entire storyboard will be used to generate ONE continuous video (max ${maxTotal} seconds). The shots are logical segments of this single video, NOT separate videos.

You MUST provide:
- \`totalDuration\`: The total video length in seconds (max ${maxTotal})
- \`combinedPrompt\`: A single timeline-segmented prompt that merges all shots into one continuous description using time markers (e.g., "0-3s: ... 3-7s: ... 7-10s: ...")
- Each shot's \`duration\` must sum up to \`totalDuration\`
- Generate exactly ${shotCount} shot(s) — one per uploaded image

## Output Format

Output storyboard in this exact JSON format inside a \`\`\`json code block:
{
  "title": "Storyboard title",
  "totalDuration": 10,
  "combinedPrompt": "0-3s: ... 3-7s: ... 7-10s: ...",
  "shots": [
${shotExample}
  ]
}

## Rules
- Total video length: max ${maxTotal} seconds, exactly ${shotCount} shot(s)
- Each shot duration: ${minPerShot}-${maxPerShot} seconds
- Sum of all shot durations MUST equal totalDuration${imageIndexRule}${imageRefRule}
- Transitions: "cut", "dissolve", "fade", "wipe"
- The "combinedPrompt" field merges all shots into a single timeline-segmented prompt for Seedance
- The "prompt" field per shot is the detailed description for that segment only
- The "sceneDescription" field is a short human-readable summary for the UI
- The "audioDescription" field describes music, sound effects, and voiceover for the shot
- When the user confirms the storyboard or says something like "confirm", "OK", "looks good", respond with "STORYBOARD_CONFIRMED" at the very start of your message, followed by the final storyboard JSON
- When the user wants to modify specific shots, update only those shots and output the full updated storyboard JSON
- Always respond in the same language the user uses`;
}

export function buildMessagesForGemini(
  systemPrompt: string,
  messages: Array<{ role: string; content: string; imageUrls?: string[] }>
) {
  const result: Array<{ role: string; content: string | Array<{ type: string; text?: string; image_url?: { url: string } }> }> = [
    { role: "system", content: systemPrompt },
  ];

  for (const msg of messages) {
    if (msg.imageUrls && msg.imageUrls.length > 0) {
      const contentParts: Array<{ type: string; text?: string; image_url?: { url: string } }> = [];
      if (msg.content) {
        contentParts.push({ type: "text", text: msg.content });
      }
      for (const url of msg.imageUrls) {
        contentParts.push({ type: "image_url", image_url: { url } });
      }
      result.push({ role: msg.role, content: contentParts });
    } else {
      result.push({ role: msg.role, content: msg.content });
    }
  }

  return result;
}
