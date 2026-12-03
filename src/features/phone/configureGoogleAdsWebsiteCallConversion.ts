import { BUSINESS } from '../../constants/business';

const GOOGLE_ADS_TAG_ID = 'AW-18499497170';
const WEBSITE_CALL_CONVERSION_LABEL = 'Zj4lCMOv27AdENLZn_VE';
const PHONE_CLICK_CONVERSION_LABEL = 'cWP7CPzmyakdENLZn_VE';

/*** Configure Google forwarding-number replacement only for the verified primary website-call action. */
export function configureGoogleAdsWebsiteCallConversion(
  googleTag: Window['gtag'],
  conversionLabel: string | undefined,
  phoneConversionCallback: (formattedNumber: string, mobileNumber: string) => void,
) {
  if (!googleTag || !isWebsiteCallConversionLabel(conversionLabel)) {
    return false;
  }

  googleTag('config', `${GOOGLE_ADS_TAG_ID}/${WEBSITE_CALL_CONVERSION_LABEL}`, {
    phone_conversion_number: BUSINESS.phoneDisplay,
    phone_conversion_callback: phoneConversionCallback,
  });

  return true;
}

/*** Keep the primary website-call label distinct from the secondary telephone-click diagnostic action. */
function isWebsiteCallConversionLabel(conversionLabel: string | undefined) {
  const isDiagnosticPhoneClickLabel = conversionLabel === PHONE_CLICK_CONVERSION_LABEL;

  return !isDiagnosticPhoneClickLabel && conversionLabel === WEBSITE_CALL_CONVERSION_LABEL;
}
