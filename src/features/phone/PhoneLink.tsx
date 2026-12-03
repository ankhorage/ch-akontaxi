'use client';

import { Children, type ComponentPropsWithoutRef, useContext } from 'react';

import { BUSINESS } from '../../constants/business';
import { MeasurementConsentContext } from '../consent/MeasurementConsentContext';
import { handlePhoneLinkClick } from './handlePhoneLinkClick';
import { PhoneNumberContext } from './PhoneNumberContext';

type PhoneLinkProps = Omit<ComponentPropsWithoutRef<'a'>, 'href'>;

/*** Render the verified call link and preserve native telephone navigation on every supported device. */
export function PhoneLink({ children, onClick, ...props }: PhoneLinkProps) {
  const hasMeasurementConsent = useContext(MeasurementConsentContext);
  const phoneNumber = useContext(PhoneNumberContext);
  const handleClick: PhoneLinkProps['onClick'] = (event) => {
    onClick?.(event);

    handlePhoneLinkClick({
      defaultPrevented: event.defaultPrevented,
      googleTag: window.gtag,
      hasMeasurementConsent,
    });
  };

  return (
    <a {...props} href={phoneNumber.href} onClick={handleClick}>
      {replaceCanonicalPhoneNumber(children, phoneNumber.display)}
    </a>
  );
}

/*** Keep the visible business number inside a phone link synchronized with its current dial target. */
function replaceCanonicalPhoneNumber(children: PhoneLinkProps['children'], displayNumber: string) {
  return Children.map(children, (child) => {
    if (typeof child === 'string') {
      return child.replace(BUSINESS.phoneDisplay, displayNumber);
    }

    return child;
  });
}
