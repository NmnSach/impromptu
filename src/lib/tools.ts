import { ToolKey } from "@/lib/types";

export const TOOLS: Record<
  ToolKey,
  {
    label: string;
    webUrl: string;
    iosScheme?: string;
    androidScheme?: string;
  }
> = {
  chatgpt: {
    label: "ChatGPT",
    webUrl: "https://chat.openai.com",
    iosScheme: "chatgpt://",
  },
  claude: {
    label: "Claude",
    webUrl: "https://claude.ai/new",
  },
  midjourney: {
    label: "Midjourney",
    webUrl: "https://discord.com/channels/@me",
  },
  suno: {
    label: "Suno",
    webUrl: "https://suno.com",
  },
  runway: {
    label: "Runway",
    webUrl: "https://app.runwayml.com",
  },
  other: {
    label: "Custom Tool",
    webUrl: "#",
  },
};

export function getToolConfig(tool: ToolKey, toolOtherLabel?: string | null) {
  const config = TOOLS[tool];

  if (tool === "other") {
    return {
      ...config,
      label: toolOtherLabel?.trim() || config.label,
    };
  }

  return config;
}
