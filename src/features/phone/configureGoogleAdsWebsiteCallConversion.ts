import { BUSINESS } from '../../constants/business';

const GOOGLE_ADS_TAG_ID = 'AW-18499497170';
const GOOGLE_ADS_CONVERSION_LABEL_PATTERN = /^[A-Za-z0-9_-]+$/u;

/*** Configure Google forwarding-number replacement only for an advertiser-provided website-call label. */
export function configureGoogleAdsWebsiteCallConversion(
  googleTag: Window['gtag'],
  conversionLabel: string | undefined,
) {
  if (!googleTag || !isGoogleAdsConversionLabel(conversionLabel)) {
    return false;
  }

  googleTag('config', `${GOOGLE_ADS_TAG_ID}/${conversionLabel}`, {
    phone_conversion_number: BUSINESS.phoneDisplay,
  });

  return true;
}

/*** Accept only the opaque label format emitted by Google Ads conversion actions. */
function isGoogleAdsConversionLabel(conversionLabel: string | undefined) {
  return Boolean(conversionLabel && GOOGLE_ADS_CONVERSION_LABEL_PATTERN.test(conversionLabel));
}
