import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client.js';

const SiteMetaContext = createContext({ siteName: 'TechPulse', dbMode: true, hubs: [], authors: [] });

export function SiteMetaProvider({ children }) {
  const [meta, setMeta] = useState({ siteName: 'TechPulse', dbMode: true, hubs: [], authors: [] });

  useEffect(() => {
    let cancelled = false;
    api('/api/meta')
      .then((data) => {
        if (!cancelled) setMeta(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return <SiteMetaContext.Provider value={meta}>{children}</SiteMetaContext.Provider>;
}

export function useSiteMeta() {
  return useContext(SiteMetaContext);
}

export function useHubTitle() {
  const { hubs } = useSiteMeta();
  return (slug) => hubs.find((hub) => hub.slug === slug)?.title || slug;
}
