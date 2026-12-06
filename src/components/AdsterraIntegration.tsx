import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

type AdConsent = "accepted" | "rejected" | null;
type BannerPlacement = {
  key: string;
  src: string;
  width: number;
  height: number;
  label: string;
};

const CONSENT_KEY = "utirekha-ad-consent";
const SOCIAL_BAR_SRC = "https://bauval.org/14/b3de5065f197d62f5cdefe5754de96c0";
const POPUNDER_SRC = "https://abscloud.org/1/8c6fff14dbce4bef7bdefad8e86f6785";
const SMARTLINK_URL = "https://araplhn.org/4/907ea22792154312dbbc4e3cc9b9eef3";

const BANNERS: Record<string, BannerPlacement> = {
  "/": {
    key: "dfe5d76d7a28b48fe5ba7333e453ec79",
    src: "https://bauval.org/22/dfe5d76d7a28b48fe5ba7333e453ec79",
    width: 728,
    height: 90,
    label: "728 × 90 banner"
  },
  "/all-tools": {
    key: "effbc8e282b7184030b02a9b191b8226",
    src: "https://bauval.org/22/effbc8e282b7184030b02a9b191b8226",
    width: 468,
    height: 60,
    label: "468 × 60 banner"
  },
  "/about": {
    key: "5389c2fdead268a730e93e58d6883b36",
    src: "https://bauval.org/22/5389c2fdead268a730e93e58d6883b36",
    width: 300,
    height: 250,
    label: "300 × 250 banner"
  },
  "/contact": {
    key: "8c62abfb7beb4810f3c537d77e9f8375",
    src: "https://bauval.org/22/8c62abfb7beb4810f3c537d77e9f8375",
    width: 160,
    height: 600,
    label: "160 × 600 banner"
  },
  "/help": {
    key: "58f4fa82c89e2578fa007ba9891c057f",
    src: "https://bauval.org/22/58f4fa82c89e2578fa007ba9891c057f",
    width: 160,
    height: 300,
    label: "160 × 300 banner"
  },
  "/privacy-policy": {
    key: "0dc3e2531457095bacf1485728419498",
    src: "https://bauval.org/21/0dc3e2531457095bacf1485728419498",
    width: 0,
    height: 0,
    label: "Native banner"
  },
  "/terms-and-conditions": {
    key: "ef167d0c7b794a63bb249e19b2479a4f",
    src: "https://bauval.org/22/ef167d0c7b794a63bb249e19b2479a4f",
    width: 320,
    height: 50,
    label: "320 × 50 banner"
  }
};

function readConsent(): AdConsent {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "rejected" ? value : null;
  } catch {
    return null;
  }
}

export default function AdsterraIntegration() {
  const { pathname } = useLocation();
  const currentPath = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  const [consent, setConsent] = useState<AdConsent>(readConsent);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 767px)").matches);
  const bannerHost = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const openSettings = () => setSettingsOpen(true);
    window.addEventListener("utirekha:open-ad-settings", openSettings);
    return () => window.removeEventListener("utirekha:open-ad-settings", openSettings);
  }, []);

  useEffect(() => {
    if (consent !== "accepted") return;

    const popunder = document.createElement("script");
    popunder.async = true;
    popunder.dataset.cfasync = "false";
    popunder.src = POPUNDER_SRC;

    const socialBar = document.createElement("script");
    socialBar.async = true;
    socialBar.dataset.cfasync = "false";
    socialBar.src = SOCIAL_BAR_SRC;

    document.head.appendChild(popunder);
    document.body.appendChild(socialBar);

    return () => {
      popunder.remove();
      socialBar.remove();
    };
  }, [consent]);

  useEffect(() => {
    const host = bannerHost.current;
    const placement = BANNERS[currentPath];
    if (!host || consent !== "accepted" || !placement) {
      if (host) host.replaceChildren();
      return;
    }

    host.replaceChildren();

    if (placement.width === 0) {
      const nativeContainer = document.createElement("div");
      nativeContainer.id = "container-" + placement.key;
      nativeContainer.className = "utirekha-native-ad";
      host.appendChild(nativeContainer);

      const nativeScript = document.createElement("script");
      nativeScript.async = true;
      nativeScript.fetchPriority = "high";
      nativeScript.dataset.cfasync = "false";
      nativeScript.src = placement.src;
      host.appendChild(nativeScript);

      return () => host.replaceChildren();
    }

    (window as Window & { atOptions?: Record<string, unknown> }).atOptions = {
      key: placement.key,
      format: "iframe",
      height: placement.height,
      width: placement.width,
      params: {}
    };

    const bannerScript = document.createElement("script");
    bannerScript.dataset.cfasync = "false";
    bannerScript.src = placement.src;
    host.appendChild(bannerScript);

    return () => {
      host.replaceChildren();
      const adWindow = window as Window & { atOptions?: Record<string, unknown> };
      if (adWindow.atOptions?.key === placement.key) delete adWindow.atOptions;
    };
  }, [consent, placement]);

  const saveChoice = (choice: Exclude<AdConsent, null>) => {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // If storage is unavailable, keep the choice for this page session.
    }
    if (consent === "accepted" && choice === "rejected") {
      window.location.reload();
      return;
    }
    setConsent(choice);
    setSettingsOpen(false);
  };

  const placement = useMemo<BannerPlacement | undefined>(() => {
    const current = BANNERS[currentPath];
    if (currentPath === "/" && isMobile && current) {
      return { key: "ef167d0c7b794a63bb249e19b2479a4f", src: "https://bauval.org/22/ef167d0c7b794a63bb249e19b2479a4f", width: 320, height: 50, label: "320 × 50 mobile banner" };
    }
    return current;
  }, [currentPath, isMobile]);
  const showSmartlink = consent === "accepted" && [
    "/about", "/contact", "/help", "/privacy-policy",
    "/terms-and-conditions", "/disclaimer", "/cookie-policy"
  ].includes(currentPath);

  return (
    <>
      {consent === "accepted" && placement && (
        <aside className="utirekha-ad-slot" aria-label={"Advertisement: " + placement.label}>
          <span className="utirekha-ad-label">Advertisement</span>
          <div
            ref={bannerHost}
            className={"utirekha-ad-frame" + (placement.width === 0 ? " utirekha-ad-frame-native" : "")}
            style={placement.width ? { width: placement.width, height: placement.height } : undefined}
          />
        </aside>
      )}

      {showSmartlink && (
        <div className="utirekha-sponsored-link">
          <span>Sponsored</span>
          <a href={SMARTLINK_URL} target="_blank" rel="sponsored noopener noreferrer">
            Discover a partner resource
          </a>
        </div>
      )}

      {(consent === null || settingsOpen) && (
        <section className="utirekha-consent" role="dialog" aria-modal="false" aria-labelledby="utirekha-consent-title">
          <div className="utirekha-consent-copy">
            <strong id="utirekha-consent-title">
              {settingsOpen ? "Advertising preferences" : "Support Utirekha with optional ads"}
            </strong>
            <p>
              {settingsOpen
                ? "Choose whether optional Adsterra advertising may load on this device. Your utility inputs are not intentionally sent to advertising partners."
                : "With your permission, Adsterra ads may use cookies or similar technologies and process technical information such as your IP address, device, browser and ad interactions. You can reject optional ads and continue using every tool."}
              {" "}Read our <a href="/privacy-policy">Privacy Policy</a> and <a href="/cookie-policy">Cookie Policy</a>.
            </p>
          </div>
          <div className="utirekha-consent-actions">
            <button type="button" className="utirekha-consent-accept" onClick={() => saveChoice("accepted")}>
              Accept ads
            </button>
            <button type="button" className="utirekha-consent-reject" onClick={() => saveChoice("rejected")}>
              Reject ads
            </button>
            {settingsOpen && (
              <button type="button" className="utirekha-consent-close" onClick={() => setSettingsOpen(false)}>
                Close
              </button>
            )}
          </div>
        </section>
      )}
    </>
  );
}
