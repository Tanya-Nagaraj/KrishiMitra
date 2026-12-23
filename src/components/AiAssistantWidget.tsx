'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  CloudSun,
  Landmark,
  Loader2,
  Send,
  Sprout,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '@/components/AppContext';
import type { AssistantMessage } from '@/lib/types';

export function AiAssistantWidget() {
  const {
    assistantOpen,
    setAssistantOpen,
    assistantPrefill,
    setAssistantPrefill,
    currentWeather,
    activeLocation,
    soilType,
    language,
    tr,
  } = useApp();

  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (assistantPrefill) {
      setInput(assistantPrefill);
      setAssistantPrefill('');
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [assistantPrefill, setAssistantPrefill]);

  useEffect(() => {
    if (assistantOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, assistantOpen, loading]);

  const sendMessage = useCallback(
    async (rawText?: string) => {
      const text = (rawText ?? input).trim();
      if (!text || loading) return;

      const userMsg: AssistantMessage = {
        id: `u_${Date.now()}`,
        role: 'user',
        text,
        createdAt: new Date().toISOString(),
      };

      const nextMessages = [...messages, userMsg];
      setMessages(nextMessages);
      setInput('');
      setErrorBanner(null);
      setLoading(true);

      try {
        const res = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: nextMessages.map((m) => ({ role: m.role, text: m.text })),
            locationName: activeLocation.isGps
              ? activeLocation.name
              : `${currentWeather.name}, ${currentWeather.state}`,
            soilType,
            weather: {
              tempC: currentWeather.tempC,
              humidity: currentWeather.humidity,
              windKmh: currentWeather.windKmh,
              rainProb: currentWeather.rainProb,
              condition: currentWeather.condition,
            },
            language,
          }),
        });

        const data = (await res.json()) as { reply?: string; error?: string };
        if (!res.ok || !data.reply) {
          setErrorBanner(
            data.error ||
              'Unable to get a response. Please check GEMINI_API_KEY in .env.local.'
          );
          return;
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            text: data.reply as string,
            createdAt: new Date().toISOString(),
          },
        ]);
      } catch {
        setErrorBanner(
          'Network error while contacting the AI assistant. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    },
    [
      activeLocation.isGps,
      activeLocation.name,
      currentWeather,
      input,
      language,
      loading,
      messages,
      soilType,
    ]
  );

  const starterChips = [
    {
      label: tr('assistant_chip_spray'),
      prompt: `Is today's weather in ${currentWeather.name} (${currentWeather.tempC}°C, ${currentWeather.windKmh} km/h wind, ${currentWeather.rainProb}% rain chance) suitable for spraying crops?`,
      icon: CloudSun,
    },
    {
      label: tr('assistant_chip_soil'),
      prompt: `Give me a practical soil and fertilizer tip for ${soilType} soil in ${currentWeather.name}.`,
      icon: Sprout,
    },
    {
      label: tr('assistant_chip_scheme'),
      prompt:
        'Which government schemes should a small farmer in Karnataka check first, and what documents are needed?',
      icon: Landmark,
    },
  ];

  return (
    <>
      {/* Floating Chat Toggle Button */}
      {!assistantOpen && (
        <button
          type="button"
          onClick={() => setAssistantOpen(true)}
          aria-label={tr('assistant_title')}
          className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 inline-flex items-center gap-2 rounded-full bg-[#1B5E20] px-4 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#144A18] transition"
        >
          <Bot className="h-5 w-5" />
          <span className="hidden sm:inline">{tr('assistant_button')}</span>
        </button>
      )}

      {/* Slide-over Chat Panel */}
      {assistantOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-end sm:p-4 bg-black/30 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label={tr('assistant_title')}
        >
          <div className="flex h-[85vh] w-full sm:h-[600px] sm:max-w-md flex-col rounded-t-2xl sm:rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between gap-2 bg-[#1B5E20] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">
                    {tr('assistant_title')}
                  </div>
                  <div className="text-[11px] text-emerald-100 truncate">
                    {currentWeather.name} • {currentWeather.tempC}°C • {soilType}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([]);
                      setErrorBanner(null);
                    }}
                    className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/15 transition"
                    aria-label={tr('assistant_clear')}
                    title={tr('assistant_clear')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setAssistantOpen(false)}
                  className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/15 transition"
                  aria-label={tr('close_btn')}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages.length === 0 && (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-emerald-200 bg-white p-3.5 text-sm text-gray-700 leading-relaxed">
                    <div className="font-bold text-[#1B5E20] mb-1">
                      {tr('assistant_welcome_title')}
                    </div>
                    <p>{tr('assistant_welcome_desc')}</p>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-gray-500">
                      {tr('assistant_quick_prompts')}
                    </div>
                    {starterChips.map((chip) => {
                      const Icon = chip.icon;
                      return (
                        <button
                          key={chip.label}
                          type="button"
                          onClick={() => void sendMessage(chip.prompt)}
                          className="w-full flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-left text-xs font-semibold text-gray-800 hover:bg-[#E8F5E9] hover:border-[#1B5E20] transition"
                        >
                          <Icon className="h-4 w-4 shrink-0 text-[#1B5E20]" />
                          <span>{chip.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#1B5E20] text-white rounded-br-sm'
                        : 'bg-white border border-gray-200 text-gray-900 rounded-bl-sm shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-gray-600">
                    <Loader2 className="h-4 w-4 animate-spin text-[#1B5E20]" />
                    <span>{tr('assistant_thinking')}</span>
                  </div>
                </div>
              )}

              {errorBanner && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-medium text-amber-950"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
                  <div className="space-y-1">
                    <p>{errorBanner}</p>
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage();
              }}
              className="border-t border-gray-200 bg-white p-3 flex items-end gap-2"
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder={tr('assistant_placeholder')}
                className="flex-1 resize-none rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none max-h-28"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B5E20] text-white hover:bg-[#144A18] disabled:opacity-50 transition"
                aria-label={tr('assistant_send')}
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
