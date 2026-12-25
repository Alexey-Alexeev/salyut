'use client';

import { useState } from 'react';
import { Check, Copy, MessageCircle, Phone, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { BUSINESS_INFO } from '@/lib/schema-constants';

const phoneDigits = BUSINESS_INFO.telephone.replace(/\D/g, '');
const phone = `+${phoneDigits}`;

function MaxContact() {
    const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'manual'>('idle');

    async function copyNumber() {
        try {
            await navigator.clipboard.writeText(phone);
            setCopyStatus('copied');
        } catch {
            setCopyStatus('manual');
        }
    }

    return (
        <Popover onOpenChange={() => setCopyStatus('idle')}>
            <PopoverTrigger asChild>
                <Button type="button" className="h-9 bg-indigo-700 px-3 text-white hover:bg-indigo-800">
                    MAX
                </Button>
            </PopoverTrigger>
            <PopoverContent align="end" sideOffset={8} className="max-w-[calc(100vw-2rem)] space-y-3" aria-label="Как написать в MAX">
                <p className="text-sm">В MAX откройте «Чаты» и найдите нас по номеру телефона.</p>
                <p className="select-all text-lg font-semibold">{BUSINESS_INFO.telephone}</p>
                <Button type="button" variant="outline" className="w-full gap-2" onClick={copyNumber} aria-live="polite">
                    {copyStatus === 'copied' ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                    {copyStatus === 'copied' ? 'Номер скопирован' : 'Скопировать номер'}
                </Button>
                {copyStatus === 'manual' && (
                    <p role="status" className="text-sm">Выделите номер выше и скопируйте его вручную.</p>
                )}
                <Button asChild className="w-full bg-indigo-700 text-white hover:bg-indigo-800">
                    <a href="https://web.max.ru/" target="_blank" rel="noopener noreferrer">Открыть MAX</a>
                </Button>
            </PopoverContent>
        </Popover>
    );
}

export function CatalogContactNotice({ className }: { className?: string }) {
    return (
        <section className={className} aria-label="Товары вне каталога">
            <div className="flex flex-col items-center gap-3 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-center sm:px-5 sm:py-4 lg:flex-row lg:justify-between lg:gap-6 lg:text-left">
                <div className="max-w-3xl">
                    <h2 className="text-lg font-bold text-orange-950 sm:text-xl">Товары вне каталога</h2>
                    <p className="mt-1 text-sm leading-5 text-gray-800">
                        Петарды, римские свечи, уличные фонтаны, наборы ракет, бластер-пулемёты, бенгальские огни и другая пиротехника.
                        {' '}Наличие и цены уточняйте по телефону или в мессенджерах.
                    </p>
                </div>
                <div className="flex w-full max-w-sm shrink-0 flex-col gap-2 lg:w-auto">
                    <Button asChild className="h-10 gap-2 bg-orange-700 text-base font-semibold text-white hover:bg-orange-800">
                        <a href={`tel:${phone}`}>
                            <Phone className="size-4" aria-hidden="true" />
                            {BUSINESS_INFO.telephone}
                        </a>
                    </Button>
                    <div className="flex gap-2">
                        <Button asChild className="h-9 flex-1 gap-1.5 bg-sky-700 px-2 text-white hover:bg-sky-800 sm:px-3">
                            <a href={`https://t.me/${phone}`} target="_blank" rel="noopener noreferrer">
                                <Send className="hidden size-4 sm:block" aria-hidden="true" />
                                Telegram
                            </a>
                        </Button>
                        <Button asChild className="h-9 flex-1 gap-1.5 bg-green-700 px-2 text-white hover:bg-green-800 sm:px-3">
                            <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer">
                                <MessageCircle className="hidden size-4 sm:block" aria-hidden="true" />
                                WhatsApp
                            </a>
                        </Button>
                        <MaxContact />
                    </div>
                </div>
            </div>
        </section>
    );
}
