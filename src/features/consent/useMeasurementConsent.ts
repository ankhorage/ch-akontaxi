'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { BUSINESS } from '../../constants/business';
import { configureGoogleAdsWebsiteCallConversion } from '../phone/configureGoogleAdsWebsiteCallConversion';
import { createGoogleAdsPhoneConversionCallback } from '../phone/createGoogleAdsPhoneConversionCallback';
import type { PhoneNumber } from '../phone/PhoneNumberContext';
import { createGoogleConsentState } from './createGoogleConsentState';

const CONSENT_STORAGE_KEY = 'akon-taxi-google-consent-v2';
const GOOGLE_ADS_TAG_ID = 'AW-18499497170';
const CANONICAL_PHONE_NUMBER: PhoneNumber = {
  display: BUSINESS.phoneDisplay,
  href: BUSINESS.phoneHref,
};

type ConsentChoice = 'granted' | 'denied';

interface UseMeasurementConsentInput {
  readonly websiteCallConversionLabel?: string;
}

/*** Own the visitor's consent state and the valid forwarding number associated with that consent. */
export function useMeasurementConsent({ websiteCallConversionLabel }: UseMeasurementConsentInput) {
  const [choice, setChoice] = useState<ConsentChoice | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<PhoneNumber>(CANONICAL_PHONE_NUMBER);
  const [isReady, setIsReady] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const hasMeasurementConsent = useRef(false);
  const hasConfiguredGoogleAdsTag = useRef(false);
  const hasConfiguredWebsiteCalls = useRef(false);
  const applyConsent = useCallback(
    (nextChoice: ConsentChoice) =>
      applyGoogleConsent({
        hasConfiguredGoogleAdsTag,
        hasConfiguredWebsiteCalls,
        hasMeasurementConsent,
        nextChoice,
        setPhoneNumber,
        websiteCallConversionLabel,
      }),
    [websiteCallConversionLabel],
  );

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const storedChoice = readStoredConsent();

      if (storedChoice) {
        applyConsent(storedChoice);
        setChoice(storedChoice);
      }
      setIsReady(true);
    });

    return () => window.clearTimeout(timeout);
  }, [applyConsent]);

  return {
    hasMeasurementConsent: choice === 'granted',
    isOpen: isReady && (choice === null || isSettingsOpen),
    isSettingsOpen,
    phoneNumber,
    openSettings: () => setIsSettingsOpen(true),
    saveChoice: (nextChoice: ConsentChoice) => {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, nextChoice);
      applyConsent(nextChoice);
      setChoice(nextChoice);
      setIsSettingsOpen(false);
      if (nextChoice === 'denied' && choice === 'granted') window.location.reload();
    },
  };
}

interface ApplyGoogleConsentInput {
  readonly hasConfiguredGoogleAdsTag: { current: boolean };
  readonly hasConfiguredWebsiteCalls: { current: boolean };
  readonly hasMeasurementConsent: { current: boolean };
  readonly nextChoice: ConsentChoice;
  readonly setPhoneNumber: (phoneNumber: PhoneNumber) => void;
  readonly websiteCallConversionLabel?: string;
}

/*** Queue permitted Google configuration and refuse all forwarding callbacks after consent is withdrawn. */
function applyGoogleConsent({
  hasConfiguredGoogleAdsTag,
  hasConfiguredWebsiteCalls,
  hasMeasurementConsent,
  nextChoice,
  setPhoneNumber,
  websiteCallConversionLabel,
}: ApplyGoogleConsentInput) {
  const isGranted = nextChoice === 'granted';
  hasMeasurementConsent.current = isGranted;
  window.gtag?.('consent', 'update', createGoogleConsentState(isGranted));

  if (!isGranted) {
    setPhoneNumber(CANONICAL_PHONE_NUMBER);
    hasConfiguredGoogleAdsTag.current = false;
    hasConfiguredWebsiteCalls.current = false;
    return;
  }

  if (!hasConfiguredGoogleAdsTag.current) {
    window.gtag?.('config', GOOGLE_ADS_TAG_ID);
    hasConfiguredGoogleAdsTag.current = true;
  }

  if (!hasConfiguredWebsiteCalls.current) {
    hasConfiguredWebsiteCalls.current = configureGoogleAdsWebsiteCallConversion(
      window.gtag,
      websiteCallConversionLabel,
      createGoogleAdsPhoneConversionCallback({
        hasMeasurementConsent: () => hasMeasurementConsent.current,
        onForwardingPhoneNumber: setPhoneNumber,
      }),
    );
  }
}

/*** Read a previously stored, valid consent choice without trusting arbitrary local storage content. */
function readStoredConsent(): ConsentChoice | null {
  const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);

  return value === 'granted' || value === 'denied' ? value : null;
}
