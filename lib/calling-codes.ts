import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
} from "libphonenumber-js/min";

const countryNames = new Intl.DisplayNames("en", { type: "region" });
const englishOrder = new Intl.Collator("en");

export const callingRegions = getCountries()
  .map((region) => ({
    region,
    name: countryNames.of(region) ?? region,
    code: "+" + getCountryCallingCode(region),
  }))
  .sort((a, b) => englishOrder.compare(a.name, b.name));

export type CallingRegion = (typeof callingRegions)[number];

export function formatInquiryPhone(value: string, region?: CallingRegion) {
  const number = value.trim();
  if (!region || !/^[\d\s().-]+$/.test(number)) return number;

  const parsed = parsePhoneNumberFromString(number, {
    defaultCountry: region.region,
    extract: false,
  });
  return parsed
    ? "+" + parsed.countryCallingCode + " " + parsed.nationalNumber
    : region.code + " " + number;
}
