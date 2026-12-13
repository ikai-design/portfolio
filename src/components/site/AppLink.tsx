import { Link, NavLink, type LinkProps, type NavLinkProps } from 'react-router-dom';
import { VIEW_TRANSITIONS } from '../../lib/viewTransitions';

/** In-app link with View Transitions where they render reliably (see lib/viewTransitions). */
export function AppLink({ viewTransition = VIEW_TRANSITIONS, ...props }: LinkProps) {
  return <Link viewTransition={viewTransition} {...props} />;
}

/** Nav link with View Transitions where they render reliably (see lib/viewTransitions). */
export function AppNavLink({ viewTransition = VIEW_TRANSITIONS, ...props }: NavLinkProps) {
  return <NavLink viewTransition={viewTransition} {...props} />;
}
