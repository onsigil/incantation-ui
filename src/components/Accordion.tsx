import { useState, type ReactNode } from 'react';

export interface AccordionItem {
  id: string;
  question: string;
  answer: ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  defaultOpenIndex?: number | null;
  singleOpen?: boolean;
  variant?: 'framed' | 'minimal';
  className?: string;
}

export function Accordion({
  items,
  defaultOpenIndex = 0,
  singleOpen = true,
  variant = 'framed',
  className = '',
}: AccordionProps) {
  const [openIds, setOpenIds] = useState<string[]>(() => {
    if (defaultOpenIndex !== null && items[defaultOpenIndex]) {
      return [items[defaultOpenIndex].id];
    }
    return [];
  });

  const toggle = (id: string) => {
    setOpenIds((cur) => {
      const exists = cur.includes(id);
      if (singleOpen) {
        return exists ? [] : [id];
      }
      return exists ? cur.filter((x) => x !== id) : [...cur, id];
    });
  };

  const isMinimal = variant === 'minimal';

  return (
    <div
      className={`border-t ${isMinimal ? 'border-[#EFEFED]' : 'border-[#DCDEDB]'} ${className}`.trim()}
    >
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const panelId = `acc-panel-${item.id}`;
        const triggerId = `acc-trigger-${item.id}`;
        return (
          <div
            key={item.id}
            className={`border-b transition-colors ${
              isMinimal
                ? 'border-[#EFEFED] bg-transparent'
                : `border-[#DCDEDB] ${isOpen ? 'bg-[#F3F5F2]/70' : 'bg-transparent'}`
            }`}
          >
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(item.id)}
              className={`group w-full flex items-center justify-between gap-5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:-outline-offset-2 ${
                isMinimal ? 'px-0 py-4' : 'py-5 px-4 sm:px-5'
              }`}
            >
              <span className="text-[16px] sm:text-[17px] font-normal tracking-[-0.015em] leading-[1.35] text-[#0A0A0A]">
                {item.question}
              </span>
              {isMinimal ? (
                <span
                  aria-hidden="true"
                  className="shrink-0 font-mono text-[15px] leading-none text-[#6B706B] group-hover:text-[#0A0A0A] transition-colors"
                >
                  {isOpen ? 'âˆ’' : '+'}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="h-[22px] w-[22px] shrink-0 bg-[#0A0A0A] text-white flex items-center justify-center font-mono text-[14px] leading-none"
                >
                  {isOpen ? 'âˆ’' : '+'}
                </span>
              )}
            </button>

            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className={`${
                  isMinimal ? 'px-0 pb-5 pr-8 text-[15px]' : 'px-4 sm:px-5 pb-5 pr-12 text-[14.5px]'
                } leading-[1.65] text-[#3A3E3A] sigil-std-enter`}
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
