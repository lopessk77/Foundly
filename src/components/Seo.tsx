import { useEffect } from 'react';

interface SeoProps {
  title: string;
  description?: string;
  image?: string;
}

export function Seo({ title, description, image }: SeoProps) {
  useEffect(() => {
    const fullTitle = title.includes('Foundly') ? title : `${title} | Foundly`;
    document.title = fullTitle;

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const desc =
      description ??
      'Foundly: peças únicas e especiais garimpadas com carinho por Cristiane.';

    setMeta('meta[name="description"]', 'name', 'description', desc);
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    if (image) {
      setMeta('meta[property="og:image"]', 'property', 'og:image', image);
    }
  }, [title, description, image]);

  return null;
}
