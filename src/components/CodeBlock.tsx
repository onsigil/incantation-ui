import { useEffect, useState } from 'react';

export interface CodeTab {
  id: string;
  label: string;
  filename?: string;
  language?: string;
  code: string;
}

export interface CodeBlockProps {
  title?: string;
  language?: string;
  code?: string;
  tabs?: CodeTab[];
  surface?: 'ink' | 'navy' | 'paper';
  output?: string;
  className?: string;
}

export function CodeBlock({
  title,
  language,
  code,
  tabs,
  surface = 'ink',
  output,
  className = '',
}: CodeBlockProps) {
  const [activeTabId, setActiveTabId] = useState<string>(tabs?.[0]?.id ?? '');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const activeTab = tabs?.find((t) => t.id === activeTabId) ?? tabs?.[0];
  const currentCode = activeTab?.code ?? code ?? '';
  const currentTitle = activeTab?.filename ?? title ?? activeTab?.label ?? language ?? 'SPEC';
  const currentLang = activeTab?.language ?? language;

  useEffect(() => {
    if (!copied && !copyError) return;
    const id = window.setTimeout(() => {
      setCopied(false);
      setCopyError(false);
    }, 1800);
    return () => window.clearTimeout(id);
  }, [copied, copyError]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopyError(true);
    }
  };

  const isPaper = surface === 'paper';
  const containerCls = isPaper
    ? 'bg-[#F3F5F2] text-[#181A1B] border border-[#E7E9E6]'
    : `${surface === 'navy' ? 'bg-[#0F1E3F]' : 'bg-[#0A0A0A]'} text-white border border-white/10`;
  const headerCls = isPaper
    ? 'bg-[#ECEEEB]/70 border-b border-[#E7E9E6]'
    : `${surface === 'navy' ? 'bg-[#0B1732]' : 'bg-[#121413]'} border-b border-white/10`;
  const tabActiveCls = isPaper ? 'border-[#0A0A0A] text-[#0A0A0A]' : 'border-white text-white';
  const tabIdleCls = isPaper
    ? 'border-transparent text-[#6B706B] hover:text-[#0A0A0A]'
    : 'border-transparent text-white/50 hover:text-white/85';
  const titleCls = isPaper ? 'text-[#181A1B]' : 'text-white/85';
  const langCls = isPaper ? 'text-[#6B706B]' : 'text-white/40';
  const copyBtnCls = isPaper
    ? 'border-[#DCDEDB] text-[#4C514C] hover:border-[#0A0A0A] hover:text-[#0A0A0A]'
    : 'border-white/18 text-white/80 hover:border-white hover:text-white';
  const preCls = isPaper ? 'text-[#181A1B]' : 'text-white/90';
  const outputWrapCls = isPaper
    ? 'border-t border-[#E7E9E6] bg-[#EAECE9]'
    : 'border-t border-white/10 bg-black/40';
  const outputLabelCls = isPaper ? 'text-[#6B706B]' : 'text-white/45';
  const outputTextCls = isPaper ? 'text-[#3A3E3A]' : 'text-[#9BB698]';

  return (
    <div className={`${containerCls} overflow-hidden ${className}`.trim()}>
      <div className={`${headerCls} px-4 min-h-[42px] flex items-center justify-between gap-3`}>
        {tabs && tabs.length > 0 ? (
          <div className="flex items-center gap-1 overflow-x-auto" role="tablist">
            {tabs.map((tab) => {
              const selected = tab.id === activeTab?.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveTabId(tab.id);
                    setCopied(false);
                  }}
                  className={`px-2.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.06em] border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    selected ? tabActiveCls : tabIdleCls
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2.5 min-w-0">
            <span className={`font-mono text-[11px] tracking-[0.05em] truncate ${titleCls}`}>
              {currentTitle}
            </span>
            {currentLang && currentLang.toUpperCase() !== currentTitle.toUpperCase() && (
              <span className={`font-mono text-[10px] uppercase tracking-[0.08em] shrink-0 ${langCls}`}>
                {currentLang}
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className={`shrink-0 font-mono text-[10.5px] uppercase tracking-[0.07em] px-2.5 py-1 border transition-colors cursor-pointer ${copyBtnCls}`}
        >
          {copied ? 'Copied' : copyError ? 'Select manually' : 'Copy'}
        </button>
      </div>

      <pre className={`p-4 sm:p-5 overflow-x-auto font-mono text-[13px] leading-[1.65] m-0 ${preCls}`}>
        <code>{currentCode}</code>
      </pre>

      {output && (
        <div className={`${outputWrapCls} px-4 sm:px-5 py-3.5`}>
          <div className={`font-mono text-[10px] uppercase tracking-[0.08em] mb-2 ${outputLabelCls}`}>
            Output
          </div>
          <pre className={`font-mono text-[12.5px] leading-[1.55] overflow-x-auto m-0 ${outputTextCls}`}>
            <code>{output}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
