import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText, Output } from "ai";

const Input = z.object({
  imageBase64: z.string().min(20),
  target: z.string().optional(),
});

export const identifyAnimal = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const gateway = createOpenAICompatible({
      name: "lovable",
      baseURL: "https://ai.gateway.lovable.dev/v1",
      headers: { "Lovable-API-Key": key },
    });

    const dataUrl = data.imageBase64.startsWith("data:")
      ? data.imageBase64
      : `data:image/jpeg;base64,${data.imageBase64}`;

    const knownAnimals = [
      "dog","cat","bird","fish","cow","horse","sheep","pig","chicken","duck",
      "lion","tiger","elephant","giraffe","zebra","monkey","panda","snake","frog",
      "rabbit","squirrel","bear","whale","dolphin","octopus","crab","shark","parrot"
    ];

    const result = await generateText({
      model: gateway("google/gemini-3-flash-preview"),
      output: Output.object({
        schema: z.object({
          found: z.boolean(),
          animal: z.string(),
          emoji: z.string(),
          message: z.string(),
        }),
      }),
      messages: [
        {
          role: "system",
          content:
            "You help kids identify animals in photos. Pick the single most prominent animal. " +
            "If you see one, return found=true, animal as a simple lowercase name from this list when possible: " +
            knownAnimals.join(", ") +
            ". emoji should be one matching emoji. message should be a short, cheerful sentence a 4-year-old can understand.",
        },
        {
          role: "user",
          content: [
            { type: "text", text: data.target ? `Looking for a ${data.target}.` : "What animal is this?" },
            { type: "image", image: dataUrl },
          ] as any,
        },
      ],
    });

    return result.experimental_output as {
      found: boolean;
      animal: string;
      emoji: string;
      message: string;
    };
  });
