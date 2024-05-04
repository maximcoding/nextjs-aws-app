const MASK_SYMBOL = '*';

const maskMiddlePart = (text: string) =>
  text.substring(1, text.length - 1).replace(/./gi, MASK_SYMBOL);

const getMaskedText = (text: string) => {
  if (text.length < 3) {
    return text.length === 2 ? `${text[0]}${MASK_SYMBOL}` : MASK_SYMBOL;
  }

  return `${text[0]}${maskMiddlePart(text)}${text[text.length - 1]}`;
};

const maskEmail = (email: string) => {
  const [name, domain] = email.split('@');

  if (!name || !domain) {
    throw new Error('Invalid mail format');
  }

  const maskedName = getMaskedText(name);

  const [domainWithoutTld, tld] = domain.split('.');

  const maskedDomain = getMaskedText(domainWithoutTld);

  return `${maskedName}@${maskedDomain}.${tld}`;
};

export default maskEmail;
