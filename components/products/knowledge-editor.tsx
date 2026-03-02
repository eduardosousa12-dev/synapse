"use client"

import { useState, useTransition } from "react"
import { Plus, Trash2, Pencil, Loader2, ChevronDown, ChevronUp, Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
    createKnowledgeEntry,
    updateKnowledgeEntry,
    deleteKnowledgeEntry,
} from "@/app/actions/products"

const TYPE_LABELS: Record<string, string> = {
    FAQ: "FAQ",
    DOCUMENT: "Documento",
    OBJECTION: "Objeção",
    SCRIPT: "Script",
    CUSTOM: "Personalizado",
}

const TYPE_COLORS: Record<string, string> = {
    FAQ: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    DOCUMENT: "bg-primary/10 text-primary border-primary/20",
    OBJECTION: "bg-destructive/10 text-destructive border-destructive/20",
    SCRIPT: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    CUSTOM: "bg-muted text-muted-foreground border-border",
}

interface KnowledgeEntry {
    id: string
    title: string
    content: string
    type: string
}

interface KnowledgeEditorProps {
    productId: string
    entries: KnowledgeEntry[]
}

function EntryForm({
    productId,
    entry,
    onDone,
}: {
    productId: string
    entry?: KnowledgeEntry
    onDone: () => void
}) {
    const [isPending, startTransition] = useTransition()
    const [type, setType] = useState(entry?.type ?? "FAQ")

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        formData.set("type", type)

        startTransition(async () => {
            if (entry) {
                await updateKnowledgeEntry(entry.id, formData)
            } else {
                await createKnowledgeEntry(productId, formData)
            }
            onDone()
        })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-3 p-4 bg-muted/40 rounded-lg border border-border">
            <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                    <Label className="text-xs">Título *</Label>
                    <Input
                        name="title"
                        placeholder="Ex: Como funciona o plano?"
                        defaultValue={entry?.title}
                        required
                        className="bg-muted border-border text-sm h-8"
                    />
                </div>
                <div className="space-y-1.5">
                    <Label className="text-xs">Tipo</Label>
                    <Select value={type} onValueChange={setType}>
                        <SelectTrigger className="bg-muted border-border h-8 text-sm">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(TYPE_LABELS).map(([value, label]) => (
                                <SelectItem key={value} value={value}>{label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-1.5">
                <Label className="text-xs">Conteúdo *</Label>
                <Textarea
                    name="content"
                    placeholder="Descreva com detalhes. Este conteúdo será enviado ao agente..."
                    defaultValue={entry?.content}
                    required
                    rows={4}
                    className="bg-muted border-border resize-none text-sm leading-relaxed"
                />
            </div>

            <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={isPending}>
                    {isPending
                        ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        : <Check className="h-3.5 w-3.5" />
                    }
                    {entry ? "Salvar" : "Adicionar"}
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={onDone}>
                    <X className="h-3.5 w-3.5" />
                    Cancelar
                </Button>
            </div>
        </form>
    )
}

function EntryRow({ entry }: { entry: KnowledgeEntry }) {
    const [expanded, setExpanded] = useState(false)
    const [editing, setEditing] = useState(false)
    const [deleting, startDelete] = useTransition()

    if (editing) {
        return <EntryForm productId="" entry={entry} onDone={() => setEditing(false)} />
    }

    return (
        <div className="border border-border rounded-lg overflow-hidden">
            <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
            >
                <span className={`text-xs px-1.5 py-0.5 rounded border font-medium shrink-0 ${TYPE_COLORS[entry.type] ?? TYPE_COLORS.CUSTOM}`}>
                    {TYPE_LABELS[entry.type] ?? entry.type}
                </span>
                <span className="text-sm font-medium text-foreground flex-1 truncate">
                    {entry.title}
                </span>
                {expanded
                    ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                }
            </button>

            {expanded && (
                <div className="px-3 pb-3 space-y-2 border-t border-border bg-muted/10">
                    <p className="text-xs text-muted-foreground leading-relaxed pt-3 whitespace-pre-wrap">
                        {entry.content}
                    </p>
                    <div className="flex gap-2 pt-1">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() => setEditing(true)}
                        >
                            <Pencil className="h-3 w-3 mr-1" />
                            Editar
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                            disabled={deleting}
                            onClick={() =>
                                startDelete(async () => {
                                    await deleteKnowledgeEntry(entry.id)
                                })
                            }
                        >
                            {deleting
                                ? <Loader2 className="h-3 w-3 animate-spin" />
                                : <Trash2 className="h-3 w-3 mr-1" />
                            }
                            Excluir
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}

export function KnowledgeEditor({ productId, entries }: KnowledgeEditorProps) {
    const [adding, setAdding] = useState(false)

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-semibold">Base de conhecimento</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        {entries.length} entrada{entries.length !== 1 ? "s" : ""} — o agente usa esse conteúdo para responder
                    </p>
                </div>
                {!adding && (
                    <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
                        <Plus className="h-3.5 w-3.5 mr-1.5" />
                        Adicionar
                    </Button>
                )}
            </div>

            {adding && (
                <EntryForm productId={productId} onDone={() => setAdding(false)} />
            )}

            {entries.length === 0 && !adding && (
                <Card className="bg-card border border-dashed border-border">
                    <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                        <p className="text-sm text-muted-foreground mb-3">
                            Nenhuma entrada ainda. Adicione FAQs, scripts de vendas, objeções e muito mais.
                        </p>
                        <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
                            <Plus className="h-3.5 w-3.5 mr-1.5" />
                            Adicionar primeira entrada
                        </Button>
                    </CardContent>
                </Card>
            )}

            {entries.length > 0 && (
                <div className="space-y-2">
                    {entries.map((entry) => (
                        <EntryRow key={entry.id} entry={entry} />
                    ))}
                </div>
            )}
        </div>
    )
}
