import { ClipboardCopy, Eraser, RefreshCw } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ShareModal, isShareDismissed } from '@/components/ShareModal'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { PageHeader } from '@/pages/PageHeader'

type TextType = 'paragraphs' | 'sentences' | 'words'

const LOREM_WORDS = [
  'lorem','ipsum','dolor','sit','amet','consectetur','adipiscing','elit','sed','do',
  'eiusmod','tempor','incididunt','ut','labore','et','dolore','magna','aliqua','enim',
  'ad','minim','veniam','quis','nostrud','exercitation','ullamco','laboris','nisi',
  'aliquip','ex','ea','commodo','consequat','duis','aute','irure','in','reprehenderit',
  'voluptate','velit','esse','cillum','fugiat','nulla','pariatur','excepteur','sint',
  'occaecat','cupidatat','non','proident','sunt','culpa','qui','officia','deserunt',
  'mollit','anim','id','est','laborum','ac','accumsan','adipisci','aliquam','ante',
  'aptent','arcu','at','auctor','augue','bibendum','blandit','class','condimentum',
  'congue','consequatur','conubia','convallis','cras','cum','curabitur','cursus',
  'dapibus','diam','dictum','dictumst','dignissim','donec','egestas','eleifend',
  'elementum','eros','etiam','euismod','facilisi','facilisis','fames','faucibus',
  'felis','fermentum','feugiat','finibus','fringilla','fusce','gravida','habitant',
  'habitasse','hac','hendrerit','himenaeos','iaculis','imperdiet','inceptos','integer',
  'interdum','justo','lacinia','lacus','laoreet','lectus','leo','libero','ligula',
  'litora','lobortis','luctus','maecenas','massa','mattis','mauris','maximus','metus',
  'mi','morbi','nam','nec','neque','nibh','nisl','nostra','nullam','nunc','odio',
  'orci','ornare','pellentesque','per','pharetra','phasellus','placerat','platea',
  'porta','porttitor','posuere','praesent','pretium','primis','proin','pulvinar',
  'purus','quam','quisque','rhoncus','ridiculus','risus','rutrum','sagittis','sapien',
  'scelerisque','semper','senectus','sociosqu','sodales','sollicitudin','suscipit',
  'suspendisse','taciti','tellus','tincidunt','torquent','tortor','tristique','turpis',
  'ultrices','ultricies','urna','varius','vehicula','vel','vestibulum','vitae','vivamus',
  'viverra','volutpat','vulputate',
]

const LOREM_FIRST = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.'

function randomWord(): string {
  return LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]
}

function generateSentence(): string {
  const len = 8 + Math.floor(Math.random() * 12)
  const words = Array.from({ length: len }, randomWord)
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1)
  return words.join(' ') + '.'
}

function generateParagraph(): string {
  const sentenceCount = 4 + Math.floor(Math.random() * 4)
  return Array.from({ length: sentenceCount }, generateSentence).join(' ')
}

function generateText(type: TextType, amount: number, startWithLorem: boolean, includeHtml: boolean): string {
  if (type === 'words') {
    const words = Array.from({ length: amount }, randomWord)
    if (startWithLorem && amount >= 2) {
      words[0] = 'lorem'
      words[1] = 'ipsum'
    }
    return words.join(' ')
  }

  if (type === 'sentences') {
    const sentences = Array.from({ length: amount }, generateSentence)
    if (startWithLorem && sentences.length > 0) {
      sentences[0] = LOREM_FIRST
    }
    return sentences.join(' ')
  }

  // paragraphs
  const paragraphs = Array.from({ length: amount }, generateParagraph)
  if (startWithLorem && paragraphs.length > 0) {
    paragraphs[0] = LOREM_FIRST + ' ' + paragraphs[0].split('. ').slice(1).join('. ')
  }

  if (includeHtml) {
    return paragraphs.map(p => `<p>${p}</p>`).join('\n\n')
  }
  return paragraphs.join('\n\n')
}

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

export function ToolPage() {
  const { t } = useTranslation()
  const [textType, setTextType] = useState<TextType>('paragraphs')
  const [amount, setAmount] = useState(5)
  const [startWithLorem, setStartWithLorem] = useState(true)
  const [includeHtml, setIncludeHtml] = useState(false)
  const [output, setOutput] = useState(() => generateText('paragraphs', 5, true, false))
  const [shareOpen, setShareOpen] = useState(false)
  const hasTriggeredShare = useRef(false)

  const triggerShareIfNeeded = useCallback(() => {
    if (!hasTriggeredShare.current && !isShareDismissed()) {
      hasTriggeredShare.current = true
      setTimeout(() => setShareOpen(true), 600)
    }
  }, [])

  const handleGenerate = useCallback(() => {
    const text = generateText(textType, amount, startWithLorem, includeHtml)
    setOutput(text)
    triggerShareIfNeeded()
  }, [textType, amount, startWithLorem, includeHtml, triggerShareIfNeeded])

  const handleCopy = useCallback(async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      toast.success(t('tool.copied'))
    } catch {
      const ta = document.createElement('textarea')
      ta.value = output
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      toast.success(t('tool.copied'))
    }
  }, [output, t])

  const handleClear = useCallback(() => {
    setOutput('')
  }, [])

  const wordCount = countWords(output)
  const paragraphCount = output ? output.split('\n\n').length : 0
  const sentenceCount = output ? (output.match(/[.!?]+/g) || []).length : 0

  return (
    <div className="space-y-0">
      <PageHeader />

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Controls */}
        <div className="mb-4 rounded-xl border bg-card shadow-sm overflow-hidden">
          <div className="border-b bg-muted/30 px-4 py-2.5">
            <span className="text-sm font-semibold text-foreground">Options</span>
          </div>
          <div className="p-4 space-y-4">
            {/* Type + Amount row */}
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">{t('tool.type')}</label>
                <div className="inline-flex rounded-lg border bg-muted/30 p-1">
                  {(['paragraphs', 'sentences', 'words'] as const).map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setTextType(type)
                        setAmount(type === 'words' ? 50 : type === 'sentences' ? 10 : 5)
                      }}
                      className={cn(
                        'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                        textType === type
                          ? 'bg-background text-foreground shadow-sm'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {t(`tool.${type}`)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="amount" className="text-sm font-medium text-foreground mb-1 block">{t('tool.amount')}</label>
                <input
                  id="amount"
                  type="number"
                  value={amount}
                  onChange={e => setAmount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
                  className="w-20 rounded-md border bg-transparent px-3 py-1.5 text-sm font-mono text-center"
                  min={1}
                  max={100}
                  dir="ltr"
                />
              </div>

              <div className="flex-1" />

              <Button onClick={handleGenerate} className="gap-1.5">
                <RefreshCw className="size-4" aria-hidden />
                {t('tool.generate')}
              </Button>
            </div>

            {/* Options row */}
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={startWithLorem}
                  onChange={e => setStartWithLorem(e.target.checked)}
                  className="size-4 rounded accent-primary"
                />
                <span className="text-sm text-foreground">{t('tool.startWithLorem')}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeHtml}
                  onChange={e => setIncludeHtml(e.target.checked)}
                  className="size-4 rounded accent-primary"
                />
                <span className="text-sm text-foreground" dir="ltr">{t('tool.includeHtml')}</span>
              </label>
            </div>
          </div>
        </div>

        {/* Output */}
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-2.5">
            <span className="text-sm font-semibold text-foreground">{t('tool.output')}</span>
            <div className="flex items-center gap-1">
              <Button onClick={handleCopy} disabled={!output} variant="ghost" size="sm" className="gap-1.5 text-muted-foreground h-7 px-2">
                <ClipboardCopy className="size-3.5" aria-hidden />
                {t('tool.copy')}
              </Button>
              <Button onClick={handleClear} disabled={!output} variant="ghost" size="sm" className="gap-1.5 text-muted-foreground h-7 px-2">
                <Eraser className="size-3.5" aria-hidden />
                {t('tool.clear')}
              </Button>
            </div>
          </div>

          <div className="min-h-[300px] sm:min-h-[400px] p-4 sm:p-6">
            {output ? (
              <div dir="ltr" className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap font-serif text-base leading-relaxed text-left">
                {output}
              </div>
            ) : (
              <div className="flex h-full min-h-[250px] items-center justify-center">
                <p className="text-sm text-muted-foreground">{t('tool.output')}</p>
              </div>
            )}
          </div>

          {output && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t bg-muted/20 px-4 py-2 text-xs text-muted-foreground">
              <span>{output.length} {t('tool.chars')}</span>
              <span className="text-muted-foreground/30">|</span>
              <span>{wordCount} {t('tool.wordCount')}</span>
              <span className="text-muted-foreground/30">|</span>
              <span>{sentenceCount} {t('tool.sentenceCount')}</span>
              <span className="text-muted-foreground/30">|</span>
              <span>{paragraphCount} {t('tool.paragraphCount')}</span>
            </div>
          )}
        </div>
      </div>

      <ShareModal open={shareOpen} onOpenChange={setShareOpen} showDismissOption />
    </div>
  )
}
