import { createContext } from 'react';

import { BUSINESS } from '../../constants/business';

export interface PhoneNumber {
  readonly display: string;
  readonly href: string;
}

const canonicalPhoneNumber: PhoneNumber = {
  display: BUSINESS.phoneDisplay,
  href: BUSINESS.phoneHref,
};

/*** Provide the currently callable number while keeping the verified business number as the default. */
export const PhoneNumberContext = createContext<PhoneNumber>(canonicalPhoneNumber);
