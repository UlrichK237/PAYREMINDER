import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatMoney } from '../../src/utils/formatters';

const plain = (s: string) => s.replace(/\u00A0/g, ' ');

describe('formatMoney', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('affiche les montants en français même si le navigateur est en anglais', () => {
    vi.stubGlobal('navigator', { language: 'en-US' });
    expect(plain(formatMoney(75000, 'XAF'))).toBe('75 000 FCFA');
  });

  it("garde l'écriture standard du XOF : « F CFA »", () => {
    vi.stubGlobal('navigator', { language: 'en-US' });
    expect(plain(formatMoney(75000, 'XOF'))).toBe('75 000 F CFA');
  });

  it("arrondit à l'unité et gère les valeurs invalides", () => {
    expect(plain(formatMoney(15000.6, 'XAF'))).toBe('15 001 FCFA');
    expect(plain(formatMoney(Number.NaN, 'XAF'))).toBe('0 FCFA');
  });
});