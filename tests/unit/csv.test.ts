import { describe, expect, it } from 'vitest';
import { parseCsv, rowsToCsvObjects, toCsv } from '../../src/shared/csv.js';

describe('CSV (H5.3)', () => {
  it('serializa filas escapando comas, comillas dobles y saltos de línea', () => {
    const csv = toCsv([
      ['id', 'title', 'notes'],
      [1, 'Apartamento centro', 'Cerca del metro, luminoso'],
      [2, 'Casa "Sol"', 'Línea 1\nLínea 2'],
    ]);

    expect(csv).toBe(
      [
        'id,title,notes',
        '1,Apartamento centro,"Cerca del metro, luminoso"',
        '2,"Casa ""Sol""","Línea 1\nLínea 2"',
      ].join('\n'),
    );
  });

  it('convierte arreglos de objetos a CSV con columnas seleccionadas', () => {
    const items = [
      { id: 10, name: 'Estudio', price: 80, secret: 'x' },
      { id: 11, name: 'Loft, terraza', price: 140, secret: 'y' },
    ];

    const csv = rowsToCsvObjects(items, ['id', 'name', 'price']);
    expect(csv).toBe('id,name,price\n10,Estudio,80\n11,"Loft, terraza",140');
  });

  it('parsea CSV con comillas escapadas, saltos internos y detecta comillas sin cerrar', () => {
    const raw =
      'id,title,notes\n1,Apartamento centro,"Cerca del metro, luminoso"\n2,"Casa ""Sol""","Línea 1\nLínea 2"';
    expect(parseCsv(raw)).toEqual([
      ['id', 'title', 'notes'],
      ['1', 'Apartamento centro', 'Cerca del metro, luminoso'],
      ['2', 'Casa "Sol"', 'Línea 1\nLínea 2'],
    ]);

    expect(() => parseCsv('id,title\n1,"Sin cerrar')).toThrow('comilla doble sin cerrar');
  });
});