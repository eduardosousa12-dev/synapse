import * as z from "zod"

export const agentSchema = z.object({
    name: z.string().min(2, { message: "Nome deve ter pelo menos 2 caracteres." }),
    description: z.string().optional(),
    avatar: z.string().url({ message: "Insira uma URL válida para o avatar." }).optional().or(z.literal("")),
    systemPrompt: z.string().min(10, { message: "System prompt obrigatório e deve ser mais detalhado." }),
    tone: z.string().default("professional"),
    model: z.string().default("anthropic/claude-sonnet-4"),
    temperature: z.number().min(0).max(1).default(0.7),
    maxTokens: z.number().min(100).max(8192).default(2048),
    productIds: z.array(z.string()).optional(),
    personalidadeId: z.string().optional(),
    publicoId: z.string().optional(),
})

export const productSchema = z.object({
    name: z.string().min(2, { message: "Nome do produto obrigatório." }),
    description: z.string().optional(),
    price: z.number().optional(),
    category: z.string().optional(),
    benefits: z.string().optional(),
    targetAudience: z.string().optional(),
    objections: z.string().optional(),
    keywords: z.string().optional(),
    problem: z.string().optional(),
    solution: z.string().optional(),
    offer: z.string().optional(),
})

export const personalidadeSchema = z.object({
    name: z.string().min(2, { message: "Nome deve ter pelo menos 2 caracteres." }),
    bio: z.string().optional(),
    brandVoice: z.string().optional(),
    credentials: z.string().optional(),
    forbiddenWords: z.string().optional(),
})

export const publicoSchema = z.object({
    name: z.string().min(2, { message: "Nome deve ter pelo menos 2 caracteres." }),
    idealClientProfile: z.string().optional(),
    persuasivePremise: z.string().optional(),
    testimonials: z.string().optional(),
    keywords: z.string().optional(),
})

export const workflowStepSchema = z.object({
    order: z.number().min(1),
    title: z.string().min(1, { message: "Título do passo obrigatório." }),
    prompt: z.string().min(1, { message: "Prompt do passo obrigatório." }),
})

export const workflowSchema = z.object({
    name: z.string().min(2, { message: "Nome deve ter pelo menos 2 caracteres." }),
    description: z.string().optional(),
    agentId: z.string().optional(),
    steps: z.array(workflowStepSchema).min(1, { message: "Adicione pelo menos 1 passo." }),
})

export type AgentFormValues = z.infer<typeof agentSchema>
export type ProductFormValues = z.infer<typeof productSchema>
export type PersonalidadeFormValues = z.infer<typeof personalidadeSchema>
export type PublicoFormValues = z.infer<typeof publicoSchema>
export type WorkflowFormValues = z.infer<typeof workflowSchema>
export type WorkflowStep = z.infer<typeof workflowStepSchema>
