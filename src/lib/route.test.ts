import { describe, expect, it } from 'vitest';
import { parseRoute, routeDirection, routeHref } from './route';

describe('parseRoute', () => {
  it('reads section and view', () => {
    expect(parseRoute('#/gym/diario')).toEqual({ section: 'gym', view: 'diario' });
    expect(parseRoute('#/info')).toEqual({ section: 'info', view: 'suplementos' });
  });

  it('falls back on empty or unknown addresses', () => {
    expect(parseRoute('')).toEqual({ section: 'nutricion', view: '' });
    expect(parseRoute('#/nada/raro')).toEqual({ section: 'nutricion', view: '' });
    expect(parseRoute('#/gym/raro')).toEqual({ section: 'gym', view: 'rutina' });
  });
});

describe('routeHref', () => {
  it('leaves the default view out and round-trips the rest', () => {
    expect(routeHref('gym', 'rutina')).toBe('#/gym');
    expect(parseRoute(routeHref('gym', 'calendario'))).toEqual({ section: 'gym', view: 'calendario' });
  });
});

describe('routeDirection', () => {
  it('follows the order of the menus', () => {
    expect(routeDirection(parseRoute('#/nutricion'), parseRoute('#/gym'))).toBe(1);
    expect(routeDirection(parseRoute('#/gym/diario'), parseRoute('#/gym'))).toBe(-1);
    expect(routeDirection(parseRoute('#/compra'), parseRoute('#/compra'))).toBe(0);
  });
});
