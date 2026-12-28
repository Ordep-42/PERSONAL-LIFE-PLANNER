"use client";

import { Pause, Play, Timer, Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { FormField } from "@/components/app/form-field";
import { SelectControl } from "@/components/app/select-control";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { focusMinutes, focusModes } from "@/modules/core/navigation";
import type { FocusMode } from "@/modules/core/types";
import { createReminderAction } from "@/modules/planner/actions";

export function FocusWidget() {
  const [focusMode, setFocusMode] = useState<FocusMode>("Foco");
  const [focus, setFocus] = useState(focusMinutes("Foco") * 60);
  const [running, setRunning] = useState(false);
  const [focusIntent, setFocusIntent] = useState("");

  const [ttsText, setTtsText] = useState("");
  const [ttsRate, setTtsRate] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [ttsVoices, setTtsVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = useState("");

  const total = focusMinutes(focusMode) * 60;
  const progress = total ? Math.min(1, focus / total) : 1;
  const time = `${String(Math.floor(focus / 60)).padStart(2, "0")}:${String(focus % 60).padStart(2, "0")}`;

  useEffect(() => {
    if (!running) {
      return;
    }
    const timer = window.setInterval(
      () => setFocus((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (focus === 0 && running) {
      setRunning(false);
      toast("Sessão concluída. Faça uma pausa.");
      void createReminderAction({
        title: "Sessão de foco concluída",
        due: new Date().toISOString(),
      }).then((result) => {
        if (!result.ok) {
          toast.error(result.error);
        }
      });
    }
  }, [focus, running]);

  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      return;
    }
    const load = () => setTtsVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  function changeFocusMode(mode: FocusMode) {
    setFocusMode(mode);
    setRunning(false);
    setFocus(focusMinutes(mode) * 60);
  }

  function resetFocus() {
    setRunning(false);
    setFocus(focusMinutes(focusMode) * 60);
  }

  function startSpeech() {
    if (!("speechSynthesis" in window)) {
      toast.error("Leitura em voz alta não suportada neste navegador.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(ttsText);
    utterance.rate = ttsRate;
    utterance.lang = "pt-BR";
    const voice = ttsVoices.find((item) => item.name === voiceName);
    if (voice) {
      utterance.voice = voice;
    }
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-accent-foreground uppercase">
            <Timer className="size-4" /> SESSÃO DE CONCENTRAÇÃO
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
            Um espaço para uma coisa de cada vez.
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Escolha uma intenção, reduza as distrações e comece no seu ritmo.
          </p>
          <Input
            className="mt-4"
            value={focusIntent}
            onChange={(event) => setFocusIntent(event.target.value)}
            placeholder="Intenção desta sessão"
          />

          <div className="mt-4 inline-flex w-full flex-wrap gap-1 rounded-2xl border border-border bg-muted p-1">
            {focusModes.map((mode) => (
              <Button
                key={mode.label}
                type="button"
                variant={focusMode === mode.label ? "secondary" : "ghost"}
                size="sm"
                className="flex-1"
                onClick={() => changeFocusMode(mode.label)}
              >
                {mode.label}
              </Button>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center">
            <div className="relative size-56">
              <svg viewBox="0 0 220 220" className="size-full -rotate-90">
                <circle
                  cx="110"
                  cy="110"
                  r="96"
                  fill="none"
                  strokeWidth="10"
                  className="stroke-border"
                />
                <circle
                  cx="110"
                  cy="110"
                  r="96"
                  fill="none"
                  strokeWidth="10"
                  strokeLinecap="round"
                  className="stroke-primary transition-all"
                  style={{ strokeDasharray: `${progress * 603} 603` }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <strong className="text-4xl font-bold tracking-tight text-foreground">
                  {time}
                </strong>
                <span className="mt-1 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground">
                  {running ? "EM ANDAMENTO" : "PRONTO PARA COMEÇAR"}
                </span>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button type="button" onClick={() => setRunning(!running)}>
                {running ? "Pausar" : "Iniciar sessão"}
              </Button>
              <Button type="button" variant="outline" onClick={resetFocus}>
                Reiniciar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 sm:p-6">
          <h3 className="text-base font-bold tracking-tight text-foreground">
            Leitura em voz alta
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Leia textos e anotações com as vozes disponíveis no navegador.
          </p>
          <Textarea
            className="mt-4 min-h-32"
            value={ttsText}
            onChange={(event) => setTtsText(event.target.value)}
            placeholder="Cole aqui um texto para ouvir..."
          />
          <FormField
            label={`Velocidade ${ttsRate.toFixed(2)}x`}
            className="mt-4"
          >
            <input
              type="range"
              min="0.75"
              max="2"
              step="0.25"
              value={ttsRate}
              className="w-full accent-primary"
              onChange={(event) => setTtsRate(Number(event.target.value))}
            />
          </FormField>
          <div className="mt-3">
            <SelectControl
              value={voiceName || "default"}
              onValueChange={(value) =>
                setVoiceName(value === "default" ? "" : value)
              }
              options={[
                { value: "default", label: "Voz padrão do sistema" },
                ...ttsVoices.map((voice) => ({
                  value: voice.name,
                  label: `${voice.name} · ${voice.lang}`,
                })),
              ]}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" onClick={startSpeech}>
              <Volume2 className="size-4" /> Ler
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                window.speechSynthesis.pause();
                setSpeaking(false);
              }}
            >
              <Pause className="size-4" /> Pausar
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                window.speechSynthesis.resume();
                setSpeaking(true);
              }}
            >
              <Play className="size-4" /> Retomar
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                window.speechSynthesis?.cancel();
                setSpeaking(false);
              }}
            >
              <VolumeX className="size-4" /> Parar
            </Button>
          </div>
          {speaking ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Lendo em voz alta...
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
