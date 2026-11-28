import { describe, expect, it } from 'vitest';
import { inBrussels, inEuQuarter } from '../src/lib/location';

describe('inBrussels', () => {
  it.each([
    ['Brussels', 'yes'],
    ['Rue Montoyer 47, 1000 Bruxelles', 'yes'],
    ['Avenue Palmerston 20', 'yes'],
    ['Place du Luxembourg', 'yes'], // Brussels square, not the country
    ['Ixelles', 'yes'],
    ['B-1040', 'yes'], // Belgian postcode notation
    ['1040 Etterbeek', 'yes'],
    ['Berlin', 'no'],
    ['Biennale de l’Image Possible, Liège', 'no'],
    ['Online', 'no'],
    ['Online and Brussels', 'yes'],
    ['See event description', 'unknown'],
    ['', 'unknown'],
    [undefined, 'unknown'],
    ['Haus der Europäischen Geschichte', 'unknown'],
  ])('%s → %s', (location, expected) => {
    expect(inBrussels(location)).toBe(expected);
  });
});

describe('inEuQuarter', () => {
  it.each([
    ['House of European History, 135 Rue Belliard/straat, 1000 Brussels', 'yes'],
    ['Rue de la Loi 107, 1040 Bruxelles, Belgium', 'yes'],
    ['Rue Archimède 34, 1000 Bruxelles', 'yes'],
    ['Place du Luxembourg 10, 1050 Ixelles', 'yes'],
    ['Bruegel Events Suite', 'no'], // venue known, but not identifiable as EU quarter
    ['Grand-Place, 1000 Bruxelles', 'no'],
    ['', 'unknown'],
    [undefined, 'unknown'],
  ])('%s → %s', (location, expected) => {
    expect(inEuQuarter(location)).toBe(expected);
  });
});
