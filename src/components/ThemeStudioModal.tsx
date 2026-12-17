import { useState, type ChangeEvent } from "react";
import { resizeContainImage, resizeSquareImage } from "../lib/image";
import { applyTheme, DEFAULT_THEME, FONT_PAIRS, THEME_PRESETS } from "../lib/theme";
import type { DecorStyle, FontPairId, MascotStyle, RadiusStyle, ThemeConfig } from "../types/app";
import { Icon } from "./Icons";

interface Props {
  initialTheme: ThemeConfig;
  onSave: (theme: ThemeConfig) => void;
  onCancel: (original: ThemeConfig) => void;
  onToast: (msg: string) => void;
}

export function ThemeStudioModal({ initialTheme, onSave, onCancel, onToast }: Props) {
  const [draft, setDraft] = useState<ThemeConfig>(initialTheme);

  function update(patch: Partial<ThemeConfig>) {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      applyTheme(next);
      return next;
    });
  }

  async function handleBgUpload(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const img = await resizeContainImage(f, 900, 0.72);
      update({ decor: "custom", bgImage: img });
    } catch {
      onToast("Não consegui ler a imagem de fundo");
    }
  }

  async function handleMascotUpload(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const img = await resizeSquareImage(f, 256);
      update({ mascot: "custom", mascotImage: img });
    } catch {
      onToast("Não consegui ler a imagem");
    }
  }

  return (
    <div className="sheet" onClick={(e) => e.target === e.currentTarget && onCancel(initialTheme)}>
      <div className="sheetbox studio-sheet">
        <div className="row between">
          <h3>Estúdio de aparência</h3>
          <button type="button" className="inst-x" onClick={() => onCancel(initialTheme)} title="Fechar">
            <Icon name="close" />
          </button>
        </div>
        <small className="muted">Personalize cores, fundo, fontes e mascote com visualização ao vivo.</small>

        <div className="studio-sec">
          <small className="cap">PALETA DE CORES</small>
          <div className="preset-grid">
            {THEME_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`preset-btn${draft.preset === p.id ? " on" : ""}`}
                onClick={() => update({ preset: p.id, accent: p.accent, bg: p.bg, card: p.card })}
              >
                <span className="swatches">
                  <i style={{ background: p.bg }} />
                  <i style={{ background: p.accent }} />
                  <i style={{ background: p.card }} />
                </span>
                <small>{p.label}</small>
              </button>
            ))}
          </div>
          <div className="color-pickers">
            <label className="cpick">
              <input
                type="color"
                value={draft.accent}
                onChange={(e) => update({ preset: "custom", accent: e.target.value })}
              />
              <span>Destaque</span>
            </label>
            <label className="cpick">
              <input
                type="color"
                value={draft.bg}
                onChange={(e) => update({ preset: "custom", bg: e.target.value })}
              />
              <span>Fundo</span>
            </label>
            <label className="cpick">
              <input
                type="color"
                value={draft.card}
                onChange={(e) => update({ preset: "custom", card: e.target.value })}
              />
              <span>Cartões</span>
            </label>
          </div>
        </div>

        <div className="studio-sec">
          <small className="cap">PLANO DE FUNDO</small>
          <div className="chips">
            {(
              [
                ["floral", "Floral"],
                ["stars", "Estrelas"],
                ["none", "Limpo"],
              ] as [DecorStyle, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`soft sm${draft.decor === id ? " on" : ""}`}
                onClick={() => update({ decor: id })}
              >
                {label}
              </button>
            ))}
            <label className={`soft sm btn${draft.decor === "custom" ? " on" : ""}`}>
              <Icon name="upload" /> Foto própria
              <input type="file" accept="image/*" hidden onChange={handleBgUpload} />
            </label>
          </div>
          {draft.decor === "custom" && draft.bgImage && (
            <label className="lbl" style={{ marginTop: 6 }}>
              Opacidade da foto ({Math.round((draft.bgOpacity ?? 0.22) * 100)}%)
              <input
                type="range"
                min={0.08}
                max={0.65}
                step={0.02}
                value={draft.bgOpacity ?? 0.22}
                onChange={(e) => update({ bgOpacity: Number(e.target.value) })}
              />
            </label>
          )}
        </div>

        <div className="studio-sec">
          <small className="cap">TIPOGRAFIA (FONTES)</small>
          <div className="font-grid">
            {(Object.keys(FONT_PAIRS) as FontPairId[]).map((id) => (
              <button
                key={id}
                type="button"
                className={`font-btn${draft.font === id ? " on" : ""}`}
                onClick={() => update({ font: id })}
              >
                <strong>{FONT_PAIRS[id].label}</strong>
                <small>{FONT_PAIRS[id].desc}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="studio-sec">
          <small className="cap">MASCOTE (TELA DE LOGIN) & BORDAS</small>
          <div className="chips">
            {(
              [
                ["bunny", "Coelhinho"],
                ["floral", "Floral"],
                ["star", "Brilho"],
                ["none", "Sem"],
              ] as [MascotStyle, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`soft sm${draft.mascot === id ? " on" : ""}`}
                onClick={() => update({ mascot: id })}
              >
                {label}
              </button>
            ))}
            <label className={`soft sm btn${draft.mascot === "custom" ? " on" : ""}`}>
              <Icon name="upload" /> Foto
              <input type="file" accept="image/*" hidden onChange={handleMascotUpload} />
            </label>
          </div>
          <div className="chips" style={{ marginTop: 8 }}>
            {(
              [
                ["round", "Arredondado"],
                ["soft", "Suave"],
                ["sharp", "Reto"],
              ] as [RadiusStyle, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`soft sm${draft.radius === id ? " on" : ""}`}
                onClick={() => update({ radius: id })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button type="button" className="primary full" onClick={() => onSave(draft)}>
          Salvar aparência
        </button>
        <button type="button" className="ghost" onClick={() => update(DEFAULT_THEME)}>
          Restaurar padrão (Vinho & Rosa)
        </button>
      </div>
    </div>
  );
}
