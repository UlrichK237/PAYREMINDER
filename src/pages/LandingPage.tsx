import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BellRing, Check, ShieldCheck, Wallet } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { BRAND_NAME } from '../config/brand';

/**
 * Page d'accueil publique (visiteurs non connectés).
 *
 * Fond animé 100 % CSS (aucune image ni vidéo à télécharger : léger sur les connexions mobiles).
 * Pour utiliser une vraie vidéo à la place, renseignez HERO_VIDEO_SRC (ex. '/hero.mp4') et déposez
 * le fichier dans le dossier public/. La vidéo n'est chargée que si l'appareil n'est pas en mode
 * "économie de données" et si l'utilisateur n'a pas demandé de réduire les animations.
 */
const HERO_VIDEO_SRC = '';
const HERO_VIDEO_POSTER = '';

const COINS = [
  { left: '7%', size: 9, dur: 19, delay: 0, dx: -30 },
  { left: '18%', size: 6, dur: 24, delay: 6, dx: 24 },
  { left: '33%', size: 12, dur: 21, delay: 3, dx: -18 },
  { left: '52%', size: 7, dur: 26, delay: 9, dx: 30 },
  { left: '68%', size: 10, dur: 20, delay: 1, dx: -26 },
  { left: '81%', size: 6, dur: 23, delay: 12, dx: 20 },
  { left: '92%', size: 11, dur: 22, delay: 5, dx: -22 },
];

const CSS = `
.ek-blob{position:absolute;border-radius:9999px;will-change:transform}
.ek-blob-a{width:56vmax;height:56vmax;left:-20vmax;top:-24vmax;background:radial-gradient(closest-side,rgba(16,185,129,.5),rgba(16,185,129,0));animation:ek-drift-a 24s ease-in-out infinite alternate}
.ek-blob-b{width:48vmax;height:48vmax;right:-18vmax;bottom:-22vmax;background:radial-gradient(closest-side,rgba(245,179,1,.2),rgba(245,179,1,0));animation:ek-drift-b 28s ease-in-out infinite alternate}
.ek-blob-c{width:40vmax;height:40vmax;left:30%;top:25%;background:radial-gradient(closest-side,rgba(6,95,70,.55),rgba(6,95,70,0));animation:ek-drift-c 32s ease-in-out infinite alternate}
@keyframes ek-drift-a{to{transform:translate3d(14vmax,10vmax,0)}}
@keyframes ek-drift-b{to{transform:translate3d(-12vmax,-8vmax,0)}}
@keyframes ek-drift-c{to{transform:translate3d(-10vmax,8vmax,0)}}
.ek-grid{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.07) 1px,transparent 1.2px);background-size:30px 30px;-webkit-mask-image:radial-gradient(ellipse at 50% 40%,#000 20%,transparent 75%);mask-image:radial-gradient(ellipse at 50% 40%,#000 20%,transparent 75%)}
.ek-vignette{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 45%,rgba(2,12,10,.55) 100%)}
.ek-coin{position:absolute;bottom:-24px;border-radius:9999px;background:radial-gradient(circle at 30% 30%,#FFD76A,#F5B301 60%,#B98100);box-shadow:0 0 18px rgba(245,179,1,.35);opacity:0;animation-name:ek-rise;animation-timing-function:linear;animation-iteration-count:infinite}
@keyframes ek-rise{0%{opacity:0;transform:translate3d(0,0,0)}10%{opacity:.65}85%{opacity:.5}100%{opacity:0;transform:translate3d(var(--dx,20px),-105vh,0)}}
.ek-float{animation:ek-float 7s ease-in-out infinite}
@keyframes ek-float{50%{transform:translateY(-8px)}}
.ek-card{opacity:0;animation-duration:14s;animation-iteration-count:infinite;animation-timing-function:cubic-bezier(.2,.7,.2,1);animation-fill-mode:both}
.ek-c1{animation-name:ek-s1}.ek-c2{animation-name:ek-s2}.ek-c3{animation-name:ek-s3}
@keyframes ek-s1{0%,5%{opacity:0;transform:translateY(18px) scale(.97)}10%,88%{opacity:1;transform:none}94%,100%{opacity:0;transform:translateY(-10px) scale(.98)}}
@keyframes ek-s2{0%,29%{opacity:0;transform:translateY(18px) scale(.97)}34%,88%{opacity:1;transform:none}94%,100%{opacity:0;transform:translateY(-10px) scale(.98)}}
@keyframes ek-s3{0%,53%{opacity:0;transform:translateY(18px) scale(.97)}58%,88%{opacity:1;transform:none}94%,100%{opacity:0;transform:translateY(-10px) scale(.98)}}
.ek-bar{animation:ek-bar 14s ease-in-out infinite both}
@keyframes ek-bar{0%,57%{width:38%}72%,100%{width:78%}}
@keyframes ek-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.ek-in{animation:ek-in .9s cubic-bezier(.2,.7,.2,1) both}
/* Transition vers la page de connexion : un rideau s'étend depuis le point de clic */
.ek-curtain{position:fixed;inset:0;z-index:60;clip-path:circle(0px at var(--cx) var(--cy));animation:ek-curtain 600ms cubic-bezier(.65,0,.35,1) forwards}
@keyframes ek-curtain{to{clip-path:circle(var(--r) at var(--cx) var(--cy))}}
.ek-leaving .ek-content{animation:ek-leave 420ms cubic-bezier(.4,0,1,1) forwards}
@keyframes ek-leave{to{opacity:0;transform:translateY(-10px) scale(.985)}}
/* Mode léger : activé automatiquement si l'appareil n'est pas assez fluide */
.ek-lite .ek-blob,.ek-lite .ek-float{animation:none!important}
.ek-lite .ek-coin{display:none}
@media (prefers-reduced-motion:reduce){
  .ek-blob,.ek-float,.ek-in,.ek-bar{animation:none!important}
  .ek-bar{width:78%}
  .ek-coin{display:none}
  .ek-card{animation:none!important;opacity:1!important;transform:none!important}
}
`;

function useAllowVideo(src: string) {
  const [allow, setAllow] = useState(false);
  useEffect(() => {
    if (!src) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setAllow(!reduced && !conn?.saveData);
  }, [src]);
  return allow;
}


/**
 * Mode léger : fond figé sur les appareils modestes (peu de mémoire, peu de processeurs, économie de
 * données) ou si la fluidité mesurée pendant ~1,5 s est inférieure à 30 images/s.
 */
function useLiteMode() {
  const [lite, setLite] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Signaux d'un appareil d'entrée de gamme ou d'une connexion économe : fond figé d'emblée.
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    if (
      nav.connection?.saveData ||
      (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
      (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2)
    ) {
      setLite(true);
      return;
    }
    let raf = 0;
    let start = 0;
    let frames = 0;
    const reset = () => {
      start = 0;
      frames = 0;
    };
    const tick = (t: number) => {
      if (!start) start = t;
      frames += 1;
      const elapsed = t - start;
      if (elapsed < 1500) {
        raf = requestAnimationFrame(tick);
      } else if ((frames * 1000) / elapsed < 30) {
        setLite(true);
      }
    };
    // Un onglet passé en arrière-plan n'est pas un appareil lent : on repart de zéro à son retour.
    document.addEventListener('visibilitychange', reset);
    const timer = window.setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, 800);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', reset);
    };
  }, []);
  return lite;
}

export function LandingPage() {
  const allowVideo = useAllowVideo(HERO_VIDEO_SRC);
  const lite = useLiteMode();
  const navigate = useNavigate();
  const [leave, setLeave] = useState<{ x: number; y: number; r: number; dark: boolean } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  /** Clic sur « Connexion » : petit rideau depuis le point de clic, puis page de connexion. */
  const goToLogin = (e: MouseEvent<HTMLAnchorElement>) => {
    // Clic molette, Ctrl, Cmd, Maj : on laisse le navigateur ouvrir le lien normalement.
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (leave) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate('/connexion');
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    // Pointeur absent (touche Entrée) : on part du centre du bouton.
    const x = e.clientX || r.left + r.width / 2;
    const y = e.clientY || r.top + r.height / 2;
    // Rayon exact jusqu'au coin le plus éloigné : le rideau finit de couvrir l'écran au moment du changement de page.
    const w = window.innerWidth;
    const h = window.innerHeight;
    const radius = Math.ceil(Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y))) + 2;
    setLeave({ x, y, r: radius, dark: document.documentElement.classList.contains('dark') });
    timer.current = window.setTimeout(() => navigate('/connexion'), 560);
  };
  const delay = (s: number) => ({ animationDelay: `${s}s` });

  return (
    <div
      className={`relative flex min-h-[100svh] flex-col overflow-hidden text-white${lite ? ' ek-lite' : ''}${leave ? ' ek-leaving' : ''}`}
      style={{ background: 'linear-gradient(160deg,#022C22 0%,#064E3B 48%,#0B1220 100%)' }}
    >
      <style>{CSS}</style>

      {/* Fond animé (décoratif) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {allowVideo && !lite && (
          <video
            className="absolute inset-0 h-full w-full object-cover opacity-40"
            src={HERO_VIDEO_SRC}
            poster={HERO_VIDEO_POSTER || undefined}
            autoPlay
            muted
            loop
            playsInline
          />
        )}
        <div className="ek-blob ek-blob-a" />
        <div className="ek-blob ek-blob-b" />
        <div className="ek-blob ek-blob-c" />
        <div className="ek-grid" />
        {COINS.map((c, i) => (
          <span
            key={i}
            className="ek-coin"
            style={
              {
                left: c.left,
                width: c.size,
                height: c.size,
                animationDuration: `${c.dur}s`,
                animationDelay: `${c.delay}s`,
                ['--dx' as string]: `${c.dx}px`,
              } as React.CSSProperties
            }
          />
        ))}
        <div className="ek-vignette" />
      </div>

      {/* En-tête */}
      <header className="ek-content absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex max-w-[1760px] items-center justify-between px-6 py-5 sm:px-10 lg:px-16 xl:px-24">
          <Link to="/" aria-label={`${BRAND_NAME}, accueil`} className="block rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/50">
            <BrandLogo variant="full" title={BRAND_NAME} className="h-9 w-auto text-white" />
          </Link>
          <Link
            to="/connexion"
            onClick={goToLogin}
            className="rounded-full border border-white/25 px-5 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/50"
          >
            Connexion
          </Link>
        </div>
      </header>

      {/* Contenu */}
      <main className="ek-content relative z-10 mx-auto grid w-full max-w-[1760px] flex-1 items-center gap-12 px-6 pb-14 pt-28 sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-16 xl:gap-24 xl:px-24">
        <div>
          <p className="ek-in text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200/80 sm:text-sm xl:text-base">
            Suivi des créances · WhatsApp et SMS
          </p>
          <h1 className="ek-in mt-4 text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl xl:text-8xl" style={delay(0.1)}>
            <span className="block text-[#F5B301]">{BRAND_NAME}&nbsp;!</span>
            <span className="block text-balance">Vos clients ont payé.</span>
          </h1>
          <p className="ek-in mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg xl:max-w-2xl xl:text-xl" style={delay(0.25)}>
            Des rappels polis par WhatsApp et SMS, et le suivi de chaque franc encaissé. Pour les commerçants, les écoles
            et les entreprises d’Afrique.
          </p>
          <div className="ek-in mt-9 flex flex-wrap items-center gap-x-6 gap-y-4" style={delay(0.4)}>
            <Link
              to="/connexion"
            onClick={goToLogin}
              className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-base font-semibold text-emerald-800 xl:px-10 xl:py-4 xl:text-lg shadow-lg shadow-black/25 transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/50"
            >
              Connexion
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link
              to="/connexion"
            onClick={goToLogin}
              className="text-sm font-medium text-white/80 underline decoration-white/30 underline-offset-4 transition hover:text-white hover:decoration-white/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/50"
            >
              Essayer la démo
            </Link>
          </div>
          <ul className="ek-in mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/65 xl:text-base" style={delay(0.55)}>
            <li className="flex items-center gap-2">
              <BellRing className="h-4 w-4 text-[#F5B301]" aria-hidden="true" /> Rappels automatiques
            </li>
            <li className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#F5B301]" aria-hidden="true" /> Paiements partiels et Mobile Money
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#F5B301]" aria-hidden="true" /> Respect strict du STOP
            </li>
          </ul>
        </div>

        {/* Histoire en trois temps : rappel, paiement, total */}
        <div className="ek-in mx-auto w-full max-w-md xl:max-w-lg 2xl:max-w-xl" style={delay(0.5)}>
          <div className="ek-float space-y-3" role="img" aria-label="Exemple : un rappel est envoyé, le client paie, le total récupéré augmente.">
            <div className="ek-card ek-c1 rounded-2xl border border-white/10 bg-white/[0.07] p-4 shadow-xl shadow-black/20">
              <div className="flex items-center gap-2 text-xs text-emerald-200/80">
                <BellRing className="h-3.5 w-3.5" aria-hidden="true" /> Rappel envoyé · WhatsApp
                <span className="ml-auto text-white/40">09:12</span>
              </div>
              <p className="mt-2 rounded-xl rounded-tl-sm bg-emerald-500/25 px-3 py-2 text-sm leading-relaxed text-white">
                Bonjour Marie, il reste 15&nbsp;000 FCFA à régler chez Boutique Soleil. Merci !
              </p>
            </div>

            <div className="ek-card ek-c2 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-4 shadow-xl shadow-black/20">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#F5B301] text-[#064E3B]">
                <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">Paiement reçu</p>
                <p className="text-xs text-white/55">Marie · Mobile Money</p>
              </div>
              <p className="font-display ml-auto whitespace-nowrap text-lg font-semibold text-[#F5B301]">+15&nbsp;000 FCFA</p>
            </div>

            <div className="ek-card ek-c3 rounded-2xl border border-white/10 bg-white/[0.07] p-4 shadow-xl shadow-black/20">
              <p className="text-xs text-emerald-200/80">Récupéré ce mois</p>
              <p className="font-display mt-1 text-3xl font-semibold tracking-tight">134&nbsp;000 FCFA</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="ek-bar h-full rounded-full bg-gradient-to-r from-emerald-400 to-[#F5B301]" style={{ width: '78%' }} />
              </div>
            </div>
          </div>
          <p className="mt-4 text-center text-[11px] text-white/35">Aperçu illustratif</p>
        </div>
      </main>

      <footer className="ek-content relative z-10 mx-auto flex w-full max-w-[1760px] flex-wrap gap-x-5 gap-y-1 px-6 pb-6 text-xs text-white/45 sm:px-10 lg:px-16 xl:px-24">
        <span>© {new Date().getFullYear()} {BRAND_NAME}</span>
        <Link to="/legal/cgu" className="hover:text-white/80">CGU</Link>
        <Link to="/legal/confidentialite" className="hover:text-white/80">Confidentialité</Link>
      </footer>

      {leave && (
        <div
          aria-hidden="true"
          className="ek-curtain"
          style={
            {
              ['--cx' as string]: `${leave.x}px`,
              ['--cy' as string]: `${leave.y}px`,
              ['--r' as string]: `${leave.r}px`,
              background: leave.dark ? '#020617' : '#F8FAFC',
            } as CSSProperties
          }
        />
      )}
    </div>
  );
}
