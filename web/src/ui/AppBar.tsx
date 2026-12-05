import type { ReactNode } from "react";
import { KeyboardIcon } from "./icons.tsx";
import { ThemeToggle } from "./ThemeToggle.tsx";
import type { ResolvedTheme } from "./theme.ts";

interface Props {
  name: string;
  /** Sigla curta mostrada no selo do app. */
  mark: string;
  theme: ResolvedTheme;
  onTheme: () => void;
  onHelp: () => void;
  /** Alternador Simplificado/Completo e outras ações do app. */
  children?: ReactNode;
}

/** Barra superior igual em todos os apps do portfólio: nome, modo, tema e ajuda. */
export function AppBar({ name, mark, theme, onTheme, onHelp, children }: Props) {
  return (
    <div className="ui-appbar">
      <div className="ui-appbar-inner">
        <a className="ui-skip" href="#conteudo">Pular para o conteúdo</a>
        <div className="ui-brand">
          <span className="ui-mark" aria-hidden="true">{mark}</span>
          <span className="ui-brand-text">
            <b>{name}</b>
            <a href="https://github.com/HimiDesenlace" target="_blank" rel="noreferrer">Portfólio de Higor Gonçalves</a>
          </span>
        </div>
        <div className="ui-appbar-actions">
          {children}
          <ThemeToggle theme={theme} onToggle={onTheme} />
          <button type="button" className="ui-icon-btn" onClick={onHelp} aria-label="Atalhos e ajuda (atalho ?)" title="Atalhos e ajuda (?)">
            <KeyboardIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
