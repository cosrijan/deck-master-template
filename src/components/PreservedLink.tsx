import React, { useEffect, useState } from 'react';
import { Link, type LinkProps, useLocation, useNavigate } from 'react-router-dom';
import { useBrand } from '../lib/brandConfig';

export interface PreservedLinkProps extends Omit<LinkProps, 'to'> {
  to: string;
}

/**
 * Wraps React Router Link so clicking between tabs always preserves active query parameters
 * (e.g., ?company=...&city=...&phone=...&accent=...&preview=1).
 * Reads location.search only after hydration so SSR HTML and initial client render match 1:1.
 */
export const PreservedLink: React.FC<PreservedLinkProps> = ({ to, ...rest }) => {
  const location = useLocation();
  const { rawSearch } = useBrand();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const activeSearch = hydrated ? location.search || rawSearch || '' : rawSearch || '';

  let target = to;
  if (activeSearch && !to.startsWith('http') && !to.startsWith('tel:') && !to.startsWith('mailto:')) {
    const [pathAndQuery, hash] = to.split('#');
    const [pathname, existingQuery] = pathAndQuery.split('?');
    const mergedSearch = existingQuery ? `?${existingQuery}` : activeSearch;
    target = `${pathname}${mergedSearch}${hash ? `#${hash}` : ''}`;
  }

  return <Link to={target} {...rest} />;
};

export function usePreservedNavigate() {
  const navigate = useNavigate();
  const location = useLocation();
  const { rawSearch } = useBrand();

  return (to: string) => {
    const activeSearch = location.search || rawSearch || '';
    if (!activeSearch) {
      navigate(to);
      return;
    }
    const [pathAndQuery, hash] = to.split('#');
    const [pathname, existingQuery] = pathAndQuery.split('?');
    const mergedSearch = existingQuery ? `?${existingQuery}` : activeSearch;
    navigate(`${pathname}${mergedSearch}${hash ? `#${hash}` : ''}`);
  };
}
