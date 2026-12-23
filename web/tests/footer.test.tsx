import { beforeAll, describe, expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import Footer from '../src/components/Footer';

const expected = [
  ['GitHub de Hugo Nienhausen', 'https://github.com/HugoNienhausen'],
  ['LinkedIn de Hugo Nienhausen', 'https://www.linkedin.com/in/hugonienhausen/'],
  ['GitHub de Joel Novio', 'https://github.com/joelng25/Aprueba-DBD'],
  ['LinkedIn de Joel Novio', 'https://www.linkedin.com/in/joel-novio/'],
];

describe('contributor footer', () => {
  const links: Record<string, string | null>[] = [];
  const groups: (string | null)[] = [];
  let icons = 0;
  let markup: string;

  beforeAll(async () => {
    markup = renderToStaticMarkup(<Footer />);
    await new HTMLRewriter()
      .on('footer a', {element(el) {
        links.push(Object.fromEntries(['href', 'aria-label', 'target', 'rel', 'class'].map(key => [key, el.getAttribute(key)])));
      }})
      .on('footer [role="group"]', {element(el) { groups.push(el.getAttribute('aria-label')); }})
      .on('footer a svg[aria-hidden="true"]', {element() { icons++; }})
      .transform(new Response(markup)).text();
  });

  test('has four links in two named groups with visible contributor names', () => {
    expect(links).toHaveLength(4);
    expect(groups).toEqual(['Hugo Nienhausen', 'Joel Novio']);
    expect(markup).toContain('>Hugo Nienhausen</p>');
    expect(markup).toContain('>Joel Novio</p>');
    expect(icons).toBe(4);
  });

  test.each(expected)('%s keeps its exact destination and external-link protection', (label, href) => {
    const link = links.find(link => link['aria-label'] === label);
    expect(link).toBeDefined();
    expect(link!.href).toBe(href);
    expect(link!.target).toBe('_blank');
    expect(link!.rel?.split(' ')).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));
    expect(link!.class).toBe('app-footer__link');
  });
});
