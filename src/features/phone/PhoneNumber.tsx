'use client';

import { useContext } from 'react';

import { PhoneNumberContext } from './PhoneNumberContext';

/*** Render the current callable display number without creating a second source of telephone state. */
export function PhoneNumber() {
  const phoneNumber = useContext(PhoneNumberContext);

  return <>{phoneNumber.display}</>;
}
