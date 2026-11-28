import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/** Redirect without returning navigate()'s value from an effect (avoids a cleanup-type warning). */
export function Redirect({ to, state }: { to: string; state?: unknown }) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(to, { replace: true, state });
  }, [navigate, to, state]);
  return null;
}
