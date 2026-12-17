import { useEffect, useState } from "react";
import { Icon } from "./Icons";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

const isInAppBrowser = () => /FBAN|FBAV|Instagram|WhatsApp|Line\/|TikTok/i.test(navigator.userAgent);

const wantsInstallParam = () => {
  const params = new URLSearchParams(location.search);
  return params.has("instalar") || params.has("install");
};

export function InstallBanner({ onToast }: { onToast: (msg: string) => void }) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(
    () => isStandalone() || (!wantsInstallParam() && localStorage.getItem("sonhos-hide-install") === "1")
  );
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      if (!isStandalone() && (wantsInstallParam() || localStorage.getItem("sonhos-hide-install") !== "1")) {
        setHidden(false);
      }
    };
    const onInstalled = () => {
      setDeferred(null);
      setHidden(true);
      setSheetOpen(false);
      onToast("Aplicativo instalado!");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    let timer: number | undefined;
    if (wantsInstallParam() && !isStandalone()) {
      timer = window.setTimeout(() => setSheetOpen(true), 250);
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      if (timer) window.clearTimeout(timer);
    };
  }, [onToast]);

  async function triggerInstall() {
    if (deferred) {
      await deferred.prompt();
      const res = await deferred.userChoice;
      if (res?.outcome === "accepted") {
        setDeferred(null);
        setHidden(true);
        setSheetOpen(false);
      }
    } else {
      setSheetOpen(true);
    }
  }

  function dismiss() {
    localStorage.setItem("sonhos-hide-install", "1");
    setHidden(true);
  }

  const ios = isIOS();
  const inApp = isInAppBrowser();

  return (
    <>
      {!hidden && (
        <div className="installbar">
          <img src="./icon-192.png" alt="" width={38} height={38} className="inst-ico" />
          <div className="inst-txt">
            <strong>Instalar Rumo aos Sonhos</strong>
            <small>Tenha o app na sua tela inicial</small>
          </div>
          <button type="button" className="primary inst-btn" onClick={triggerInstall}>
            Baixar
          </button>
          <button type="button" className="inst-x" onClick={dismiss} title="Fechar">
            <Icon name="close" />
          </button>
        </div>
      )}

      {sheetOpen && (
        <div className="sheet" onClick={(e) => e.target === e.currentTarget && setSheetOpen(false)}>
          <div className="sheetbox">
            <div className="inst-hero">
              <img src="./icon-192.png" alt="" width={64} height={64} className="inst-appico" />
              <h3>
                {deferred ? "Baixar Rumo aos Sonhos" : ios ? "Instalar no iPhone" : "Instalar aplicativo"}
              </h3>
              <small className="muted">
                {deferred
                  ? "Instale na tela inicial para abrir em tela cheia como aplicativo."
                  : ios
                  ? "Leva 5 segundos pelo Safari:"
                  : "Adicione à sua tela inicial:"}
              </small>
            </div>

            {inApp && !deferred && (
              <div className="banner" style={{ margin: 0 }}>
                Você abriu por dentro de outro app (WhatsApp/Instagram). Toque no menu do canto e escolha{" "}
                <b>Abrir no {ios ? "Safari" : "Chrome"}</b> antes de instalar.
              </div>
            )}

            {deferred ? (
              <>
                <button type="button" className="primary full" onClick={triggerInstall}>
                  <Icon name="download" /> Instalar agora
                </button>
                <button type="button" className="ghost" onClick={() => setSheetOpen(false)}>
                  Agora não
                </button>
              </>
            ) : ios ? (
              <>
                <div className="inst-steps">
                  <div className="inst-step">
                    <span className="tile t0"><Icon name="share" /></span>
                    <div>
                      <b>1. Toque em Compartilhar</b>
                      <small className="muted">Na barra inferior (ou superior) do Safari</small>
                    </div>
                  </div>
                  <div className="inst-step">
                    <span className="tile t2"><Icon name="addbox" /></span>
                    <div>
                      <b>2. Adicionar à Tela de Início</b>
                      <small className="muted">Role as opções e confirme em <b>Adicionar</b></small>
                    </div>
                  </div>
                </div>
                <button type="button" className="primary full" onClick={() => setSheetOpen(false)}>
                  Entendi
                </button>
              </>
            ) : (
              <>
                <div className="inst-steps">
                  <div className="inst-step">
                    <span className="tile t0"><Icon name="download" /></span>
                    <div>
                      <b>Menu do navegador (⋮)</b>
                      <small className="muted">
                        Toque nos três pontinhos no topo e escolha <b>Instalar aplicativo</b> ou{" "}
                        <b>Adicionar à tela inicial</b>.
                      </small>
                    </div>
                  </div>
                </div>
                <button type="button" className="primary full" onClick={() => setSheetOpen(false)}>
                  Entendi
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
