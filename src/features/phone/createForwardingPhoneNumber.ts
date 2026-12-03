interface ForwardingPhoneNumber {
  readonly display: string;
  readonly href: string;
}

/*** Accept one Swiss Google forwarding number only when its display and dialable forms identify the same number. */
export function createForwardingPhoneNumber(
  formattedNumber: string,
  mobileNumber: string,
): ForwardingPhoneNumber | null {
  const formattedPhoneNumber = normalizeSwissPhoneNumber(formattedNumber);
  const mobilePhoneNumber = normalizeSwissPhoneNumber(mobileNumber);

  if (!formattedPhoneNumber || !mobilePhoneNumber || formattedPhoneNumber !== mobilePhoneNumber) {
    return null;
  }

  return {
    display: formattedNumber.trim(),
    href: `tel:${mobilePhoneNumber}`,
  };
}

/*** Normalize the accepted national or international Swiss telephone representation to E.164. */
function normalizeSwissPhoneNumber(value: string) {
  const compactValue = value.trim().replace(/[\s().-]/gu, '');
  const internationalNumber = compactValue.startsWith('+')
    ? compactValue
    : compactValue.startsWith('41')
      ? `+${compactValue}`
      : compactValue.startsWith('0')
        ? `+41${compactValue.slice(1)}`
        : '';

  return /^\+41\d{9}$/u.test(internationalNumber) ? internationalNumber : null;
}
