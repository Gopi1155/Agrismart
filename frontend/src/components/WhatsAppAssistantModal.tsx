import React, { useState, useEffect } from 'react';
import { X, Send, MessageCircle, CheckCircle2, RefreshCw, Phone, Sparkles, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '../context/LanguageContext';
import SpeechMicButton from './SpeechMicButton';

interface Props {
  onClose: () => void;
}

interface ChatItem {
  id: string;
  direction: 'INBOUND' | 'OUTBOUND';
  text: string;
  time: string;
  eventType?: string;
  status?: string;
  errorDetail?: string;
}

const WhatsAppAssistantModal: React.FC<Props> = ({ onClose }) => {
  const { user, token, login } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [provider, setProvider] = useState('sandbox_preview');
  const [whatsappNumber, setWhatsappNumber] = useState(user?.whatsappNumber || user?.phone || '');
  const [whatsappOptIn, setWhatsappOptIn] = useState(user?.whatsappOptIn !== false);
  const [roleServices, setRoleServices] = useState<Array<{ key: string; title: string; cmd: string }>>([]);
  const [roleDailyTopics, setRoleDailyTopics] = useState<Array<{ key: string; label: string; cmd: string }>>([]);
  const [selectedWaServices, setSelectedWaServices] = useState<string[]>([]);
  const [businessNumber, setBusinessNumber] = useState('');
  const [dailyMandiSubscribed, setDailyMandiSubscribed] = useState(false);
  const [dailyMandiPromptPending, setDailyMandiPromptPending] = useState(false);
  const [prefSavedMsg, setPrefSavedMsg] = useState('');
  const [testingLive, setTestingLive] = useState(false);
  const [liveTestNotice, setLiveTestNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const fetchWhatsAppStatus = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/whatsapp/logs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setProvider(data.provider || 'sandbox_preview');
        setWhatsappNumber(data.whatsappNumber || user?.whatsappNumber || user?.phone || '');
        setWhatsappOptIn(data.whatsappOptIn !== false);
        setRoleServices(data.roleServices || []);
        setRoleDailyTopics(data.roleDailyTopics || []);
        setSelectedWaServices(
          Array.isArray(data.whatsappServices) && data.whatsappServices.length > 0
            ? data.whatsappServices
            : (data.dailyMandiSubscribed ? ['mandi'] : [])
        );
        setBusinessNumber(data.businessNumber || '');
        setDailyMandiSubscribed(Boolean(data.dailyMandiSubscribed));
        setDailyMandiPromptPending(Boolean(data.dailyMandiPromptPending));

        const formatted: ChatItem[] = (data.logs || [])
          .slice()
          .reverse()
          .map((l: any) => ({
            id: l._id,
            direction: l.direction === 'INBOUND' ? 'INBOUND' : 'OUTBOUND',
            text: l.message,
            time: l.createdAt ? new Date(l.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
            eventType: l.eventType,
            status: l.status,
            errorDetail: l.errorDetail || ''
          }));

        if (formatted.length === 0 && data.welcomePreview) {
          formatted.push({
            id: 'preview_welcome',
            direction: 'OUTBOUND',
            text: data.welcomePreview,
            time: 'Now',
            eventType: 'WELCOME_PREVIEW'
          });
        }
        setMessages(formatted);
      }
    } catch (err) {
      console.error('WhatsApp status fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWhatsAppStatus();
  }, [language]);

  const sendCommand = async (cmdText: string) => {
    const clean = cmdText.trim();
    if (!clean || !token) return;

    setSending(true);
    setInputText('');
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [
      ...prev,
      { id: `in_${Date.now()}`, direction: 'INBOUND', text: clean, time: nowTime }
    ]);

    try {
      const res = await fetch('/api/whatsapp/test-bot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ message: clean })
      });
      const data = await res.json();
      if (data.success && data.reply) {
        if (data.user) {
          setDailyMandiSubscribed(Boolean(data.user.dailyMandiSubscribed));
          setDailyMandiPromptPending(Boolean(data.user.dailyMandiPromptPending));
        }
        setMessages((prev) => [
          ...prev,
          {
            id: `out_${Date.now()}`,
            direction: 'OUTBOUND',
            text: data.reply,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (err) {
      console.error('WhatsApp bot error:', err);
    } finally {
      setSending(false);
    }
  };

  const handleSavePreferences = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/whatsapp/preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          whatsappNumber,
          whatsappOptIn,
          whatsappServices: selectedWaServices,
          preferredLanguage: language,
          resendWelcome: true
        })
      });
      const data = await res.json();
      if (data.success) {
        if (user) {
          login(token, { ...user, whatsappNumber: data.whatsappNumber, whatsappOptIn: data.whatsappOptIn, preferredLanguage: data.preferredLanguage || language });
        }
        setPrefSavedMsg('Saved & Welcome sent!');
        setTimeout(() => setPrefSavedMsg(''), 3000);
        fetchWhatsAppStatus();
      }
    } catch (err) {
      console.error('WhatsApp pref error:', err);
    }
  };

  const handleSendRealTest = async (mode: 'template' | 'welcome' = 'template') => {
    if (!token) return;
    setTestingLive(true);
    setLiveTestNotice(null);
    try {
      const res = await fetch('/api/whatsapp/send-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ mode })
      });
      const data = await res.json();
      if (data.success) {
        if (data.delivered) {
          setLiveTestNotice({
            ok: true,
            text: `Sent via ${data.provider} (${data.status}) to ${data.to}. Check WhatsApp on your phone!`
          });
        } else {
          setLiveTestNotice({
            ok: false,
            text: data.errorDetail || `Status: ${data.status} (${data.provider})`
          });
        }
        fetchWhatsAppStatus();
      } else {
        setLiveTestNotice({ ok: false, text: data.message || 'Test send failed' });
      }
    } catch (err) {
      setLiveTestNotice({ ok: false, text: 'Network error while testing WhatsApp delivery' });
    } finally {
      setTestingLive(false);
    }
  };

  const isMandiRole = ['FARMER', 'AQUACULTURE', 'AQUACULTURE_PROVIDER'].includes(String(user?.role || '').toUpperCase());
  const quickCommands = [
    'hlo',
    ...(isMandiRole && !dailyMandiSubscribed ? ['YES', 'NO'] : []),
    ...roleServices.slice(0, 4).map((s) => s.cmd),
    'SUPPORT'
  ];
  const uniqueCommands = Array.from(new Set(quickCommands));

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-emerald-500/30 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[88vh] text-slate-100">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 px-5 py-4 flex items-center justify-between border-b border-emerald-500/30">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center shadow-lg">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-white flex items-center gap-2">
                <span>AgriSmart WhatsApp Control &amp; Updates</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 uppercase">
                  {provider === 'sandbox_preview' ? 'Live Bot Ready' : `${provider} active`}
                </span>
              </h2>
              <p className="text-xs text-emerald-100/85">
                {user?.name} • {user?.role} • {user?.district || 'All India'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* WhatsApp Number & Opt-In Bar */}
        <div className="bg-slate-800/80 px-5 py-3 border-b border-slate-700/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2 flex-1 min-w-[220px] flex-wrap gap-y-2">
            <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <input
              type="tel"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="WhatsApp Number"
              className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white w-36 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <div className="flex items-center space-x-1 bg-slate-900 border border-slate-700 rounded-xl px-2 py-1">
              <Globe className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="notranslate bg-transparent text-xs text-amber-200 font-semibold focus:outline-none cursor-pointer"
                title="WhatsApp & Website Language"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-slate-900 text-white">
                    {l.nativeName} ({l.code.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center space-x-1.5 text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={whatsappOptIn}
                onChange={(e) => setWhatsappOptIn(e.target.checked)}
                className="rounded border-slate-600 text-emerald-500"
              />
              <span>WhatsApp Updates ON</span>
            </label>
          </div>
          <div className="flex items-center space-x-2">
            {prefSavedMsg && (
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {prefSavedMsg}
              </span>
            )}
            <button
              onClick={handleSavePreferences}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-xl transition cursor-pointer"
            >
              Save &amp; Send Welcome
            </button>
            <button
              onClick={() => handleSendRealTest('template')}
              disabled={testingLive}
              className="bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-bold px-3 py-1.5 rounded-xl transition cursor-pointer"
              title="Send Meta hello_world template to your WhatsApp phone"
            >
              {testingLive ? 'Sending...' : 'Test Real Phone'}
            </button>
            {(() => {
              const latestOut = messages.slice().reverse().find((m) => m.direction === 'OUTBOUND');
              const cleanDigits = whatsappNumber.replace(/\D/g, '');
              const targetWa = businessNumber
                ? businessNumber.replace(/\D/g, '')
                : (cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits);
              const prefill = businessNumber ? 'hlo' : (latestOut?.text || 'hlo');
              if (!targetWa) return null;
              return (
                <a
                  href={`https://wa.me/${targetWa}?text=${encodeURIComponent(prefill)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/10 hover:bg-white/20 text-emerald-300 font-bold px-3 py-1.5 rounded-xl transition"
                >
                  Open WhatsApp App
                </a>
              );
            })()}
          </div>
        </div>

        {/* Selectable Daily Role Updates Bar */}
        {roleDailyTopics.length > 0 && (
          <div className="bg-slate-800/50 px-5 py-2 border-b border-slate-700/70 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-300 font-bold mr-1">Daily WhatsApp Alerts ({user?.role}):</span>
            {roleDailyTopics.map((topic) => {
              const active = selectedWaServices.includes(topic.key);
              return (
                <button
                  key={topic.key}
                  type="button"
                  onClick={() =>
                    setSelectedWaServices((prev) =>
                      prev.includes(topic.key) ? prev.filter((k) => k !== topic.key) : [...prev, topic.key]
                    )
                  }
                  className={`px-2.5 py-0.5 rounded-full font-bold border transition cursor-pointer ${
                    active
                      ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-emerald-500/50'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {topic.label}
                </button>
              );
            })}
          </div>
        )}

        {provider === 'sandbox_preview' && (
          <div className="bg-amber-950/70 border-b border-amber-500/30 px-5 py-2 text-[11px] text-amber-200">
            <strong>Preview Mode:</strong> Real phone delivery needs Meta WhatsApp Cloud API (<code className="bg-slate-950 px-1 rounded">WHATSAPP_TOKEN</code> &amp; <code className="bg-slate-950 px-1 rounded">WHATSAPP_PHONE_NUMBER_ID</code>) or Twilio keys in Render Environment. Use <strong>Open WhatsApp App</strong> or test commands below anytime.
          </div>
        )}

        {liveTestNotice && (
          <div
            className={`px-5 py-2 text-[11px] border-b ${
              liveTestNotice.ok
                ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-950/80 border-rose-500/40 text-rose-200'
            }`}
          >
            <strong>{liveTestNotice.ok ? 'WhatsApp Sent:' : 'Delivery Blocked:'}</strong> {liveTestNotice.text}
          </div>
        )}

        {/* Chat Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0B141A]">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-xs text-slate-400 gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Loading your WhatsApp alerts &amp; role menu...</span>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.direction === 'INBOUND' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs shadow-md whitespace-pre-wrap leading-relaxed ${
                    m.direction === 'INBOUND'
                      ? 'bg-[#005C4B] text-white rounded-br-sm'
                      : 'bg-[#202C33] text-slate-100 border border-white/10 rounded-bl-sm'
                  }`}
                >
                  {m.eventType && m.direction === 'OUTBOUND' && (
                    <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-300 mb-1 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> {m.eventType.replace(/_/g, ' ')}
                      </span>
                      {m.status && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[8px] ${
                            m.status.includes('FAILED')
                              ? 'bg-rose-500/25 text-rose-200'
                              : m.status.startsWith('SENT_') || m.status.startsWith('META_')
                                ? 'bg-emerald-500/25 text-emerald-200'
                                : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {m.status.replace(/_/g, ' ')}
                        </span>
                      )}
                    </div>
                  )}
                  <div>{m.text}</div>
                  {m.errorDetail && (
                    <div className="mt-1.5 text-[10px] bg-rose-950/60 border border-rose-500/40 text-rose-200 rounded-lg px-2 py-1">
                      {m.errorDetail}
                    </div>
                  )}
                  <div className="text-[10px] text-slate-400 text-right mt-1">{m.time}</div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Quick Command Chips */}
        <div className="px-4 py-2 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center gap-1.5">
          {isMandiRole && dailyMandiSubscribed && (
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-600/30 text-emerald-200 border border-emerald-400/50">
              ☀️ Daily Mandi ON
            </span>
          )}
          {isMandiRole && dailyMandiPromptPending && !dailyMandiSubscribed && (
            <span className="text-[11px] font-bold text-amber-300 mr-1">
              Daily Mandi Prices?
            </span>
          )}
          {uniqueCommands.map((cmd) => (
            <button
              key={cmd}
              onClick={() => sendCommand(cmd)}
              disabled={sending}
              className={`text-[11px] font-bold px-2.5 py-1 rounded-full border transition cursor-pointer ${
                cmd === 'YES'
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400'
                  : cmd === 'NO'
                    ? 'bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 border-rose-400/40'
                    : 'bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/30'
              }`}
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* Input Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendCommand(inputText);
          }}
          className="p-3 bg-slate-900 border-t border-slate-800 flex items-center space-x-2"
        >
          <input
            type="text"
            aria-label="WhatsApp command or message"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder='Type or speak "MANDI", "WEATHER", "REQUESTS", or "BOOK ..."'
            className="flex-1 bg-slate-800 border border-slate-700 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <SpeechMicButton
            value={inputText}
            onResult={setInputText}
            mode="replace"
            position="inline"
            size="md"
            dark
            ariaLabel="Speak WhatsApp command or query"
          />
          <button
            type="submit"
            disabled={sending || !inputText.trim()}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold p-2.5 rounded-2xl transition cursor-pointer"
            title="Send WhatsApp Command"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default WhatsAppAssistantModal;
