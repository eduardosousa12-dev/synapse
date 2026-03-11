"use client"

import { useEffect, useRef, useState } from "react"
import { Send, Loader2, Bot, Trash2 } from "lucide-react"
import { ModelSelector } from "@/components/chat/model-selector"
import { DEFAULT_MODEL } from "@/lib/models"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { deleteConversation } from "@/app/actions/chat"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface Message {
    id: string
    role: "USER" | "ASSISTANT" | "SYSTEM"
    content: string
    createdAt: Date
}

interface Agent {
    id: string
    name: string
    description: string | null
    tone: string
}

interface ChatInterfaceProps {
    conversationId: string
    agent: Agent
    initialMessages: Message[]
}

function TypingIndicator() {
    return (
        <div className="flex items-end gap-2 max-w-[80%]">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 shrink-0">
                <Bot className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="bg-card border border-border rounded-2xl rounded-bl-sm px-4 py-3">
                <div className="flex gap-1 items-center h-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:0ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:300ms]" />
                </div>
            </div>
        </div>
    )
}

function MessageBubble({ message }: { message: Message }) {
    const isUser = message.role === "USER"

    return (
        <div className={cn("flex items-end gap-2", isUser && "flex-row-reverse")}>
            {!isUser && (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 shrink-0">
                    <Bot className="h-3.5 w-3.5 text-primary" />
                </div>
            )}
            <div
                className={cn(
                    "max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed",
                    isUser
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-card border border-border text-foreground rounded-bl-sm"
                )}
            >
                <p className="whitespace-pre-wrap break-words">{message.content}</p>
                <p className={cn(
                    "text-xs mt-1",
                    isUser ? "text-primary-foreground/60" : "text-muted-foreground"
                )}>
                    {new Date(message.createdAt).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                    })}
                </p>
            </div>
        </div>
    )
}

export function ChatInterface({ conversationId, agent, initialMessages }: ChatInterfaceProps) {
    const [messages, setMessages] = useState<Message[]>(initialMessages)
    const [input, setInput] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL)
    const bottomRef = useRef<HTMLDivElement>(null)
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages, loading])

    async function sendMessage() {
        const text = input.trim()
        if (!text || loading) return

        setInput("")
        setError(null)

        const optimisticMsg: Message = {
            id: `optimistic-${Date.now()}`,
            role: "USER",
            content: text,
            createdAt: new Date(),
        }
        setMessages((prev) => [...prev, optimisticMsg])
        setLoading(true)

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ conversationId, message: text, model: selectedModel }),
            })

            const data = await res.json()

            if (!res.ok) {
                setError(data.error ?? "Erro ao enviar mensagem.")
                setMessages((prev) => prev.filter((m) => m.id !== optimisticMsg.id))
                return
            }

            const assistantMsg: Message = {
                id: data.id,
                role: "ASSISTANT",
                content: data.content,
                createdAt: new Date(),
            }
            setMessages((prev) => [...prev, assistantMsg])
        } catch {
            setError("Erro de conexão. Tente novamente.")
            setMessages((prev) => prev.filter((m) => m.id !== optimisticMsg.id))
        } finally {
            setLoading(false)
            textareaRef.current?.focus()
        }
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    return (
        <div className="flex flex-col h-full">
            {/* Agent header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card shrink-0">
                <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                        <Bot className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-foreground">{agent.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{agent.tone}</p>
                    </div>
                </div>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Excluir conversa</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta conversa e todas as mensagens serão excluídas permanentemente.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={() => deleteConversation(conversationId)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                                Excluir
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && !loading && (
                    <div className="flex flex-col items-center justify-center h-full text-center py-12">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-4">
                            <Bot className="h-7 w-7 text-primary" />
                        </div>
                        <p className="font-semibold text-foreground mb-1">Olá! Sou {agent.name}</p>
                        <p className="text-sm text-muted-foreground max-w-xs">
                            {agent.description ?? "Como posso ajudar você hoje?"}
                        </p>
                    </div>
                )}

                {messages.map((msg) => (
                    <MessageBubble key={msg.id} message={msg} />
                ))}

                {loading && <TypingIndicator />}

                {error && (
                    <p className="text-xs text-destructive text-center">{error}</p>
                )}

                <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="shrink-0 px-4 py-3 border-t border-border bg-background">
                <div className="flex items-end gap-2">
                    <Textarea
                        ref={textareaRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={`Mensagem para ${agent.name}... (Enter para enviar, Shift+Enter para nova linha)`}
                        rows={1}
                        className="bg-muted border-border resize-none min-h-[40px] max-h-[120px] overflow-y-auto text-sm"
                        disabled={loading}
                    />
                    <Button
                        onClick={sendMessage}
                        disabled={!input.trim() || loading}
                        size="icon"
                        className="shrink-0 h-10 w-10"
                    >
                        {loading
                            ? <Loader2 className="h-4 w-4 animate-spin" />
                            : <Send className="h-4 w-4" />
                        }
                    </Button>
                </div>
                <div className="flex items-center justify-between mt-1.5">
                    <ModelSelector value={selectedModel} onChange={setSelectedModel} />
                    <p className="text-xs text-muted-foreground">
                        Enter para enviar · Shift+Enter para nova linha
                    </p>
                </div>
            </div>
        </div>
    )
}
