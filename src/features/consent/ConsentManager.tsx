'use client';

import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import Link from 'next/link';
import Script from 'next/script';
import type { ReactNode } from 'react';

import { PhoneNumberContext } from '../phone/PhoneNumberContext';
import { MeasurementConsentContext } from './MeasurementConsentContext';
import { useMeasurementConsent } from './useMeasurementConsent';

const GOOGLE_ADS_TAG_ID = 'AW-18499497170';

interface ConsentManagerProps {
  readonly children?: ReactNode;
  readonly measurementEnabled?: boolean;
  readonly websiteCallConversionLabel?: string;
}

/*** Render no tracking or consent UI unless optional measurement is explicitly enabled at build time. */
export function ConsentManager({
  children,
  measurementEnabled = false,
  websiteCallConversionLabel,
}: ConsentManagerProps) {
  if (!measurementEnabled) {
    return (
      <MeasurementConsentContext.Provider value={false}>
        {children}
      </MeasurementConsentContext.Provider>
    );
  }
  return (
    <EnabledConsentManager websiteCallConversionLabel={websiteCallConversionLabel}>
      {children}
    </EnabledConsentManager>
  );
}

/*** Preserve explicit opt-in and revocation only when optional measurement is enabled. */
function EnabledConsentManager({
  children,
  websiteCallConversionLabel,
}: Pick<ConsentManagerProps, 'children' | 'websiteCallConversionLabel'>) {
  const { hasMeasurementConsent, isOpen, isSettingsOpen, openSettings, phoneNumber, saveChoice } =
    useMeasurementConsent({ websiteCallConversionLabel });
  return (
    <MeasurementConsentContext.Provider value={hasMeasurementConsent}>
      <PhoneNumberContext.Provider value={phoneNumber}>
        {children}
        <GoogleMeasurement isEnabled={hasMeasurementConsent} />
        {isOpen ? (
          <ConsentDialog
            isSettingsOpen={isSettingsOpen}
            onAccept={() => saveChoice('granted')}
            onDecline={() => saveChoice('denied')}
          />
        ) : (
          <button className="consent-manager__reopen" onClick={openSettings} type="button">
            Datenschutz-Einstellungen
          </button>
        )}
      </PhoneNumberContext.Provider>
    </MeasurementConsentContext.Provider>
  );
}

interface GoogleMeasurementProps {
  readonly isEnabled: boolean;
}

/*** Load optional measurement only after the visitor has explicitly granted consent. */
function GoogleMeasurement({ isEnabled }: GoogleMeasurementProps) {
  return isEnabled ? (
    <>
      <Script
        id="google-ads-tag"
        src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_TAG_ID}`}
        strategy="afterInteractive"
      />
      <Analytics />
      <SpeedInsights />
    </>
  ) : null;
}

interface ConsentDialogProps {
  readonly isSettingsOpen: boolean;
  readonly onAccept: () => void;
  readonly onDecline: () => void;
}

/*** Render the focused choice dialog without adding a separate third-party consent platform. */
function ConsentDialog({ isSettingsOpen, onAccept, onDecline }: ConsentDialogProps) {
  return (
    <aside
      aria-describedby="consent-description"
      aria-labelledby="consent-title"
      className="consent-manager"
    >
      <div className="consent-manager__content">
        <h2 id="consent-title">Optionale Messung</h2>
        <p id="consent-description">
          Dürfen wir Google Ads für Werbe- und Anrufmessung sowie Vercel für Nutzungsstatistiken
          verwenden? Auch ohne Zustimmung können Sie uns jederzeit anrufen.
        </p>
        {isSettingsOpen ? (
          <p>
            Sie können Ihre Einwilligung jederzeit widerrufen. Details finden Sie in unserer{' '}
            <Link href="/impressum#datenschutz">Datenschutzerklärung</Link>.
          </p>
        ) : null}
        <div className="consent-manager__actions">
          <button className="button" onClick={onAccept} type="button">
            Akzeptieren
          </button>
          <button className="button button--ghost" onClick={onDecline} type="button">
            Ablehnen
          </button>
          <Link className="consent-manager__details" href="/impressum#datenschutz">
            Datenschutz
          </Link>
        </div>
      </div>
    </aside>
  );
}
