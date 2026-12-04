'use client';

import { type ComponentProps, useContext } from 'react';

import { PhoneLink } from './PhoneLink';
import { PhoneNumberContext } from './PhoneNumberContext';

type PhoneCallToActionProps = Omit<ComponentProps<typeof PhoneLink>, 'children'> & {
  readonly showNumber?: boolean;
  readonly showSupportingText?: boolean;
};

/*** Render a callable CTA whose wording follows the validated effective telephone destination. */
export function PhoneCallToAction({
  className,
  showNumber = false,
  showSupportingText = false,
  ...props
}: PhoneCallToActionProps) {
  const phoneNumber = useContext(PhoneNumberContext);
  const isTollFree = isSwissTollFreePhoneNumber(phoneNumber.href);
  const label = isTollFree ? 'Gratis anrufen' : 'Jetzt anrufen';

  return (
    <span className={showSupportingText ? 'phone-call-action' : undefined}>
      <PhoneLink {...props} className={className}>
        <span aria-hidden="true">☎</span>
        <span>{label}</span>
        {showNumber ? (
          <span className="phone-call-action__number">{phoneNumber.display}</span>
        ) : null}
      </PhoneLink>
      {showSupportingText && isTollFree ? (
        <span className="phone-call-action__support">Kostenlos aus der Schweiz</span>
      ) : null}
    </span>
  );
}

/*** Identify the Swiss toll-free destination range after the callable number has been validated. */
function isSwissTollFreePhoneNumber(phoneHref: string) {
  return /^tel:\+41800\d{6}$/u.test(phoneHref);
}
