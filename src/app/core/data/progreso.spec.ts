import { nivelesEntrenamiento } from './progreso';

describe('nivelesEntrenamiento', () => {
  it('golpe perfecto: 3/3 → 2, 2/3 → 1, 1/3 y 0/3 → 0', () => {
    expect(nivelesEntrenamiento('golpe', 3 / 3)).toBe(2);
    expect(nivelesEntrenamiento('golpe', 2 / 3)).toBe(1);
    expect(nivelesEntrenamiento('golpe', 1 / 3)).toBe(0);
    expect(nivelesEntrenamiento('golpe', 0 / 3)).toBe(0);
  });

  it('esquivar: 10/10 → 2, 5-9 → 1, 0-4 → 0', () => {
    expect(nivelesEntrenamiento('esquivar', 10 / 10)).toBe(2);
    expect(nivelesEntrenamiento('esquivar', 9 / 10)).toBe(1);
    expect(nivelesEntrenamiento('esquivar', 5 / 10)).toBe(1);
    expect(nivelesEntrenamiento('esquivar', 4 / 10)).toBe(0);
    expect(nivelesEntrenamiento('esquivar', 0 / 10)).toBe(0);
  });

  it('combo: 12/12 → 2, 6-11 → 1, 0-5 → 0', () => {
    expect(nivelesEntrenamiento('combo', 12 / 12)).toBe(2);
    expect(nivelesEntrenamiento('combo', 11 / 12)).toBe(1);
    expect(nivelesEntrenamiento('combo', 6 / 12)).toBe(1);
    expect(nivelesEntrenamiento('combo', 5 / 12)).toBe(0);
    expect(nivelesEntrenamiento('combo', 0 / 12)).toBe(0);
  });

  it('ki: 90-100 % → 2, 50-89 % → 1, menos de 50 % → 0', () => {
    expect(nivelesEntrenamiento('ki', 1)).toBe(2);
    expect(nivelesEntrenamiento('ki', 0.9)).toBe(2);
    expect(nivelesEntrenamiento('ki', 0.89)).toBe(1);
    expect(nivelesEntrenamiento('ki', 0.8)).toBe(1);
    expect(nivelesEntrenamiento('ki', 0.5)).toBe(1);
    expect(nivelesEntrenamiento('ki', 0.49)).toBe(0);
  });
});
