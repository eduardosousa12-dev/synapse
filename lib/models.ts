export interface ModelOption {
    id: string       // OpenRouter model ID (e.g. "anthropic/claude-sonnet-4")
    name: string     // Display name
    provider: string // Provider key
    tag?: string     // Optional badge (e.g. "Recomendado", "Rápido")
}

export interface ModelProvider {
    key: string
    label: string
    icon: string // emoji or short label
    models: ModelOption[]
}

export const MODEL_PROVIDERS: ModelProvider[] = [
    {
        key: "anthropic",
        label: "Claude",
        icon: "✦",
        models: [
            { id: "anthropic/claude-sonnet-4", name: "Claude Sonnet 4", provider: "anthropic", tag: "Recomendado" },
            { id: "anthropic/claude-sonnet-4.5", name: "Claude Sonnet 4.5", provider: "anthropic" },
            { id: "anthropic/claude-sonnet-4.6", name: "Claude Sonnet 4.6", provider: "anthropic" },
            { id: "anthropic/claude-haiku-4.5", name: "Claude Haiku 4.5", provider: "anthropic", tag: "Rápido" },
            { id: "anthropic/claude-opus-4", name: "Claude Opus 4", provider: "anthropic" },
            { id: "anthropic/claude-opus-4.1", name: "Claude Opus 4.1", provider: "anthropic" },
            { id: "anthropic/claude-opus-4.5", name: "Claude Opus 4.5", provider: "anthropic", tag: "Mais capaz" },
            { id: "anthropic/claude-opus-4.6", name: "Claude Opus 4.6", provider: "anthropic" },
        ],
    },
    {
        key: "openai",
        label: "GPT",
        icon: "◈",
        models: [
            { id: "openai/gpt-4.1", name: "GPT-4.1", provider: "openai" },
            { id: "openai/gpt-4.1-mini", name: "GPT-4.1 Mini", provider: "openai", tag: "Rápido" },
            { id: "openai/gpt-4.1-nano", name: "GPT-4.1 Nano", provider: "openai", tag: "Ultra rápido" },
            { id: "openai/gpt-4o", name: "GPT-4o", provider: "openai" },
            { id: "openai/gpt-4o-mini", name: "GPT-4o Mini", provider: "openai" },
            { id: "openai/gpt-5", name: "GPT-5", provider: "openai", tag: "Mais capaz" },
            { id: "openai/gpt-5-mini", name: "GPT-5 Mini", provider: "openai" },
            { id: "openai/gpt-5-pro", name: "GPT-5 Pro", provider: "openai" },
            { id: "openai/o3", name: "o3", provider: "openai", tag: "Raciocínio" },
            { id: "openai/o3-pro", name: "o3 Pro", provider: "openai" },
            { id: "openai/o4-mini", name: "o4-mini", provider: "openai" },
        ],
    },
    {
        key: "google",
        label: "Gemini",
        icon: "◆",
        models: [
            { id: "google/gemini-2.5-pro", name: "Gemini 2.5 Pro", provider: "google", tag: "Mais capaz" },
            { id: "google/gemini-2.5-flash", name: "Gemini 2.5 Flash", provider: "google", tag: "Rápido" },
            { id: "google/gemini-2.5-flash-lite", name: "Gemini 2.5 Flash Lite", provider: "google", tag: "Ultra rápido" },
            { id: "google/gemini-3-pro-preview", name: "Gemini 3 Pro", provider: "google" },
            { id: "google/gemini-3-flash-preview", name: "Gemini 3 Flash", provider: "google" },
            { id: "google/gemini-3.1-pro-preview", name: "Gemini 3.1 Pro", provider: "google" },
            { id: "google/gemini-2.0-flash-001", name: "Gemini 2.0 Flash", provider: "google" },
        ],
    },
    {
        key: "x-ai",
        label: "Grok",
        icon: "✕",
        models: [
            { id: "x-ai/grok-4", name: "Grok 4", provider: "x-ai", tag: "Mais capaz" },
            { id: "x-ai/grok-4-fast", name: "Grok 4 Fast", provider: "x-ai", tag: "Rápido" },
            { id: "x-ai/grok-4.1-fast", name: "Grok 4.1 Fast", provider: "x-ai" },
            { id: "x-ai/grok-3", name: "Grok 3", provider: "x-ai" },
            { id: "x-ai/grok-3-mini", name: "Grok 3 Mini", provider: "x-ai" },
        ],
    },
    {
        key: "deepseek",
        label: "DeepSeek",
        icon: "◎",
        models: [
            { id: "deepseek/deepseek-v3.2", name: "DeepSeek V3.2", provider: "deepseek", tag: "Mais capaz" },
            { id: "deepseek/deepseek-chat", name: "DeepSeek Chat", provider: "deepseek" },
            { id: "deepseek/deepseek-r1", name: "DeepSeek R1", provider: "deepseek", tag: "Raciocínio" },
            { id: "deepseek/deepseek-r1-0528", name: "DeepSeek R1 0528", provider: "deepseek" },
        ],
    },
    {
        key: "meta-llama",
        label: "Llama",
        icon: "🦙",
        models: [
            { id: "meta-llama/llama-4-maverick", name: "Llama 4 Maverick", provider: "meta-llama", tag: "Mais capaz" },
            { id: "meta-llama/llama-4-scout", name: "Llama 4 Scout", provider: "meta-llama" },
            { id: "meta-llama/llama-3.3-70b-instruct", name: "Llama 3.3 70B", provider: "meta-llama" },
        ],
    },
    {
        key: "mistralai",
        label: "Mistral",
        icon: "▲",
        models: [
            { id: "mistralai/mistral-large", name: "Mistral Large", provider: "mistralai", tag: "Mais capaz" },
            { id: "mistralai/mistral-medium-3.1", name: "Mistral Medium 3.1", provider: "mistralai" },
            { id: "mistralai/codestral-2508", name: "Codestral", provider: "mistralai", tag: "Código" },
            { id: "mistralai/devstral-medium", name: "Devstral Medium", provider: "mistralai" },
            { id: "mistralai/mistral-small-3.2-24b-instruct", name: "Mistral Small 3.2", provider: "mistralai", tag: "Rápido" },
        ],
    },
    {
        key: "qwen",
        label: "Qwen",
        icon: "◇",
        models: [
            { id: "qwen/qwen3-max", name: "Qwen 3 Max", provider: "qwen", tag: "Mais capaz" },
            { id: "qwen/qwen3-235b-a22b", name: "Qwen 3 235B", provider: "qwen" },
            { id: "qwen/qwen3-coder", name: "Qwen 3 Coder", provider: "qwen", tag: "Código" },
            { id: "qwen/qwen3-32b", name: "Qwen 3 32B", provider: "qwen", tag: "Rápido" },
            { id: "qwen/qwen3.5-397b-a17b", name: "Qwen 3.5 397B", provider: "qwen" },
        ],
    },
]

export const ALL_MODELS: ModelOption[] = MODEL_PROVIDERS.flatMap((p) => p.models)

export const DEFAULT_MODEL = "anthropic/claude-sonnet-4"

export function getModelById(id: string): ModelOption | undefined {
    return ALL_MODELS.find((m) => m.id === id)
}

export function getModelLabel(id: string): string {
    return getModelById(id)?.name ?? id
}

export function getProviderIcon(providerId: string): string {
    return MODEL_PROVIDERS.find((p) => p.key === providerId)?.icon ?? "?"
}
