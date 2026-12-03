import { createForwardingPhoneNumber } from './createForwardingPhoneNumber';

interface CreateGoogleAdsPhoneConversionCallbackInput {
  readonly hasMeasurementConsent: () => boolean;
  readonly onForwardingPhoneNumber: (phoneNumber: {
    readonly display: string;
    readonly href: string;
  }) => void;
}

/*** Create a consent-checked Google callback that accepts only synchronized forwarding telephone data. */
export function createGoogleAdsPhoneConversionCallback({
  hasMeasurementConsent,
  onForwardingPhoneNumber,
}: CreateGoogleAdsPhoneConversionCallbackInput) {
  return (formattedNumber: string, mobileNumber: string) => {
    if (!hasMeasurementConsent()) {
      return;
    }

    const forwardingPhoneNumber = createForwardingPhoneNumber(formattedNumber, mobileNumber);

    if (forwardingPhoneNumber) {
      onForwardingPhoneNumber(forwardingPhoneNumber);
    }
  };
}
