import { Check, CreditCard, RotateCcw, ShieldCheck, Smartphone, Wallet } from 'lucide-react';
import { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { ACCESSORIES, BACKDROPS, BAND_MEMBERS, INSTRUMENTS, SHOP_PACKS } from '../data/gameData';
import { formatLocalPrice, formatUsd, getCountry, TRANSLATIONS } from '../data/i18n';
import {
  GOOGLE_PLAY_SUPPORTED_METHODS,
  restoreGooglePlayPurchases,
} from '../services/googlePlayBilling';
import type {
  AccessoryId,
  BackdropId,
  BandMemberId,
  CountryCode,
  InstrumentId,
  LanguageCode,
  PlayerProgress,
  ShopPackDef,
} from '../types/game';
import { AccessoryOverlay, BandAnimalAvatar, InstrumentEmblem, StarGlyph } from './CustomIcons';
import { LocaleSelectorBar } from './LocaleSelectorBar';
import { ParentGateModal } from './ParentGateModal';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';

interface ShopViewProps {
  progress: PlayerProgress;
  onChangeLanguage: (lang: LanguageCode) => void;
  onChangeCountry: (country: CountryCode) => void;
  onUnlockInstrumentWithStars: (id: InstrumentId, cost: number) => void;
  onUnlockBandMemberWithStars: (id: BandMemberId, cost: number) => void;
  onUnlockBackdropWithStars: (id: BackdropId, cost: number) => void;
  onUnlockAccessoryWithStars: (id: AccessoryId, cost: number) => void;
  onPurchasePack: (packId: ShopPackDef['id']) => void;
  onOpenParentsCorner?: () => void;
}

export function ShopView({
  progress,
  onChangeLanguage,
  onChangeCountry,
  onUnlockInstrumentWithStars,
  onUnlockBandMemberWithStars,
  onUnlockBackdropWithStars,
  onUnlockAccessoryWithStars,
  onPurchasePack,
  onOpenParentsCorner,
}: ShopViewProps) {
  const [pendingPack, setPendingPack] = useState<ShopPackDef | null>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [restoreStatus, setRestoreStatus] = useState<string | null>(null);
  const t = TRANSLATIONS[progress.language];
  const countryInfo = getCountry(progress.country);
  const isUsd = countryInfo.currency === 'USD';

  const handleRestorePurchases = async () => {
    soundEngine.playPop();
    const res = await restoreGooglePlayPurchases();
    if (!res.available) {
      setRestoreStatus(
        'Modo de prueba activo: las compras se restauran automáticamente al abrir la app desde Google Play.'
      );
      return;
    }
    if (res.packIds.length === 0) {
      setRestoreStatus('No se encontraron compras previas en tu cuenta de Google Play.');
      return;
    }
    res.packIds.forEach((id) => onPurchasePack(id));
    setRestoreStatus(`Se restauraron ${res.packIds.length} paquete(s) de Google Play.`);
  };

  const lockedInstruments = INSTRUMENTS.filter((i) => !i.isFree);
  const lockedMembers = BAND_MEMBERS.filter((m) => !m.isFree);
  const lockedBackdrops = BACKDROPS.filter((b) => !b.isFree);
  const lockedAccessories = ACCESSORIES.filter((a) => !a.isFree);
  const mainPacks = SHOP_PACKS.filter((p) => !p.seasonal);
  const seasonalPacks = SHOP_PACKS.filter((p) => p.seasonal);

  const renderPackCard = (pack: ShopPackDef) => {
    const owned = progress.purchasedPacks.includes(pack.id);
    const localLabel = formatLocalPrice(pack.priceUsd, progress.country);
    const usdLabel = formatUsd(pack.priceUsd);
    const btnClass =
      pack.id === 'pack_instrumentos' || pack.id === 'pack_primavera'
        ? 'btn-toy-meadow'
        : pack.id === 'pack_escenario' || pack.id === 'pack_navidad'
        ? 'btn-toy-sky'
        : 'btn-toy-coral';
    return (
      <div
        key={pack.id}
        className="storybook-card flex h-full flex-col justify-between rounded-[2rem] p-6"
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-2xl font-bold text-[#4B3224]">
              {pack.name}
            </h3>
            <div className="text-right shrink-0">
              <span
                className="tabular-nums block font-display text-xl font-bold"
                style={{ color: pack.accentColor }}
              >
                {localLabel}
              </span>
              {!isUsd && (
                <span className="tabular-nums block text-xs font-bold text-[#6E5444]">
                  ≈ {usdLabel} USD
                </span>
              )}
            </div>
          </div>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-[#6E5444]">
            {pack.description}
          </p>
          <ul className="mt-4 space-y-2 border-t-2 border-[#F3E7CF] pt-4 text-sm font-bold text-[#4B3224]">
            {pack.includesText.map((line) => (
              <li key={line} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#2FA660]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6">
          <button
            type="button"
            disabled={owned || progress.shopDisabled}
            onClick={() => {
              soundEngine.playPop();
              setPendingPack(pack);
            }}
            className={`flex min-h-12 w-full items-center justify-center rounded-2xl px-5 py-3 font-display text-base font-bold ${
              owned
                ? 'border-2 border-[#45C47B] bg-[#E8FAF0] text-[#1D7A43]'
                : progress.shopDisabled
                ? 'border-2 border-[#E3D1B0] bg-[#F5ECD9] text-[#8A6E57]'
                : btnClass
            }`}
          >
            {owned
              ? t.unlocked
              : progress.shopDisabled
              ? 'Compras pausadas por papá/mamá'
              : `${t.unlockFor} ${localLabel}`}
          </button>
          {!owned && !progress.shopDisabled && (
            <p className="mt-2 text-center text-xs font-semibold text-[#6E5444]">
              {t.chargedInUsdNote} ({usdLabel} USD)
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-[#6E5444]">
            <ShieldCheck className="h-4 w-4 text-[#2FA660]" />
            <span>{t.shopSubtitle}</span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#4B3224] sm:text-4xl">
            {t.shopTitle}
          </h1>
        </div>

        <div className="storybook-card flex items-center gap-3 rounded-3xl px-5 py-3">
          <StarGlyph className="h-8 w-8" />
          <div>
            <p className="text-xs font-bold text-[#6E5444]">{t.starsWord}</p>
            <p className="tabular-nums font-display text-2xl font-bold leading-none text-[#4B3224]">
              {progress.stars}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <LocaleSelectorBar
          language={progress.language}
          country={progress.country}
          onChangeLanguage={onChangeLanguage}
          onChangeCountry={onChangeCountry}
        />
      </div>

      <section className="storybook-card mt-6 rounded-[2rem] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 font-display text-lg font-bold text-[#4B3224]">
              <ShieldCheck className="h-5 w-5 text-[#2FA660]" />
              <span>Pagos seguros con Google Play Billing</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-[#6E5444] sm:text-sm">
              Cumple con las políticas de Google Play para apps infantiles: control parental obligatorio y cobros seguros.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleRestorePurchases()}
              className="btn-toy-cream flex min-h-10 items-center gap-1.5 rounded-2xl px-4 py-2 font-display text-xs font-bold whitespace-nowrap sm:text-sm"
            >
              <RotateCcw className="h-4 w-4 text-[#3194DE]" />
              <span>Restaurar compras</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setShowPrivacy(true);
              }}
              className="font-display text-xs font-bold text-[#6E5444] underline hover:text-[#4B3224] sm:text-sm"
            >
              Privacidad
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {GOOGLE_PLAY_SUPPORTED_METHODS.map((m) => (
            <div
              key={m.id}
              className="flex items-center gap-2.5 rounded-2xl border-2 border-[#F0E2C6] bg-white px-3 py-2.5"
            >
              {m.id === 'card' ? (
                <CreditCard className="h-4 w-4 shrink-0 text-[#3194DE]" />
              ) : m.id === 'carrier' ? (
                <Smartphone className="h-4 w-4 shrink-0 text-[#2FA660]" />
              ) : (
                <Wallet className="h-4 w-4 shrink-0 text-[#F5A618]" />
              )}
              <span className="font-display text-xs font-bold leading-tight text-[#4B3224]">
                {m.label}
              </span>
            </div>
          ))}
        </div>

        {restoreStatus && (
          <p className="mt-3 rounded-xl bg-[#E8FAF0] px-3.5 py-2 text-xs font-bold text-[#1D7A43]">
            {restoreStatus}
          </p>
        )}
      </section>

      {progress.shopDisabled && (
        <section className="storybook-card mt-6 flex flex-col items-start justify-between gap-3 rounded-[2rem] bg-[#FFF8E6] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-[#4B3224]">
              Compras pausadas desde el Rincón de Papás
            </h2>
            <p className="text-sm font-semibold text-[#6E5444]">
              Los paquetes de pago están desactivados por seguridad. Puedes seguir canjeando estrellas gratis.
            </p>
          </div>
          {onOpenParentsCorner && (
            <button
              type="button"
              onClick={onOpenParentsCorner}
              className="btn-toy-cream min-h-11 shrink-0 rounded-2xl px-4 py-2 font-display text-sm font-bold whitespace-nowrap"
            >
              Abrir Rincón de Papás
            </button>
          )}
        </section>
      )}

      <section className="mt-8">
        <h2 className="font-display text-2xl font-bold text-[#4B3224]">
          {t.shopPacksTitle}
        </h2>
        <p className="mt-1 text-sm font-semibold text-[#6E5444]">
          {t.shopPacksDesc}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {mainPacks.map(renderPackCard)}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-[#4B3224]">
          Paquetes de temporada
        </h2>
        <p className="mt-1 text-sm font-semibold text-[#6E5444]">
          Ediciones festivas con escenarios, accesorios y estrellas de regalo.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {seasonalPacks.map(renderPackCard)}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-[#4B3224]">
          {t.shopStarsTitle}
        </h2>
        <p className="mt-1 text-sm font-semibold text-[#6E5444]">
          {t.shopStarsDesc}
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lockedInstruments.map((inst) => {
            const owned = progress.unlockedInstruments.includes(inst.id);
            const canAfford = progress.stars >= inst.starCost;
            return (
              <div
                key={inst.id}
                className="storybook-card flex items-center justify-between gap-4 rounded-3xl p-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4DF]">
                    <InstrumentEmblem id={inst.id} color={inst.accentColor} className="h-9 w-9" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#4B3224]">{inst.name}</h3>
                    <p className="text-xs font-semibold text-[#6E5444]">
                      {formatLocalPrice(inst.priceUsd, progress.country)}
                      {!isUsd ? ` · ${formatUsd(inst.priceUsd)}` : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={owned || !canAfford}
                  onClick={() => onUnlockInstrumentWithStars(inst.id, inst.starCost)}
                  className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2 font-display text-sm font-bold whitespace-nowrap ${
                    owned
                      ? 'bg-[#E8FAF0] text-[#1D7A43]'
                      : canAfford
                      ? 'btn-toy-sun'
                      : 'bg-[#F0E6D5] text-[#8C705C]'
                  }`}
                >
                  {owned ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>OK</span>
                    </>
                  ) : (
                    <>
                      <StarGlyph className="h-4 w-4" />
                      <span className="tabular-nums">{inst.starCost}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}

          {lockedMembers.map((member) => {
            const owned = progress.unlockedBandMembers.includes(member.id);
            const canAfford = progress.stars >= member.starCost;
            return (
              <div
                key={member.id}
                className="storybook-card flex items-center justify-between gap-4 rounded-3xl p-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-[#FFFBF2]">
                    <BandAnimalAvatar id={member.id} image={member.image} name={member.name} />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#4B3224]">{member.name}</h3>
                    <p className="text-xs font-semibold text-[#6E5444]">
                      Nivel {member.unlockLevel} · {formatLocalPrice(member.priceUsd, progress.country)}
                      {!isUsd ? ` · ${formatUsd(member.priceUsd)}` : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={owned || !canAfford}
                  onClick={() => onUnlockBandMemberWithStars(member.id, member.starCost)}
                  className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2 font-display text-sm font-bold whitespace-nowrap ${
                    owned
                      ? 'bg-[#E8FAF0] text-[#1D7A43]'
                      : canAfford
                      ? 'btn-toy-sun'
                      : 'bg-[#F0E6D5] text-[#8C705C]'
                  }`}
                >
                  {owned ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>OK</span>
                    </>
                  ) : (
                    <>
                      <StarGlyph className="h-4 w-4" />
                      <span className="tabular-nums">{member.starCost}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}

          {lockedBackdrops.map((bg) => {
            const owned = progress.unlockedBackdrops.includes(bg.id);
            const canAfford = progress.stars >= bg.starCost;
            return (
              <div
                key={bg.id}
                className="storybook-card flex items-center justify-between gap-4 rounded-3xl p-4"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`h-14 w-14 shrink-0 rounded-2xl border-2 border-white shadow-sm ${
                      bg.id === 'estrellas'
                        ? 'bg-gradient-to-b from-[#1D2D50] to-[#4A5A8C]'
                        : 'bg-gradient-to-b from-[#BCE3FF] via-[#FFF3C7] to-[#D6F5D6]'
                    }`}
                  />
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#4B3224]">{bg.name}</h3>
                    <p className="text-xs font-semibold text-[#6E5444]">Escenario</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={owned || !canAfford}
                  onClick={() => onUnlockBackdropWithStars(bg.id, bg.starCost)}
                  className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2 font-display text-sm font-bold whitespace-nowrap ${
                    owned
                      ? 'bg-[#E8FAF0] text-[#1D7A43]'
                      : canAfford
                      ? 'btn-toy-sun'
                      : 'bg-[#F0E6D5] text-[#8C705C]'
                  }`}
                >
                  {owned ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>OK</span>
                    </>
                  ) : (
                    <>
                      <StarGlyph className="h-4 w-4" />
                      <span className="tabular-nums">{bg.starCost}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}

          {lockedAccessories.map((acc) => {
            const owned = progress.unlockedAccessories.includes(acc.id);
            const canAfford = progress.stars >= acc.starCost;
            return (
              <div
                key={acc.id}
                className="storybook-card flex items-center justify-between gap-4 rounded-3xl p-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4DF]">
                    <AccessoryOverlay id={acc.id} className="w-10" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#4B3224]">{acc.name}</h3>
                    <p className="text-xs font-semibold text-[#6E5444]">Accesorio</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={owned || !canAfford}
                  onClick={() => onUnlockAccessoryWithStars(acc.id, acc.starCost)}
                  className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2 font-display text-sm font-bold whitespace-nowrap ${
                    owned
                      ? 'bg-[#E8FAF0] text-[#1D7A43]'
                      : canAfford
                      ? 'btn-toy-sun'
                      : 'bg-[#F0E6D5] text-[#8C705C]'
                  }`}
                >
                  {owned ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>OK</span>
                    </>
                  ) : (
                    <>
                      <StarGlyph className="h-4 w-4" />
                      <span className="tabular-nums">{acc.starCost}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {pendingPack && (
        <ParentGateModal
          packId={pendingPack.id}
          itemTitle={pendingPack.name}
          priceUsd={pendingPack.priceUsd}
          language={progress.language}
          country={progress.country}
          onClose={() => setPendingPack(null)}
          onConfirm={() => {
            onPurchasePack(pendingPack.id);
            setPendingPack(null);
          }}
        />
      )}

      {showPrivacy && <PrivacyPolicyModal onClose={() => setShowPrivacy(false)} />}
    </div>
  );
}
