import {
  createContext,
  useContext,
  type AnchorHTMLAttributes,
  type ComponentType,
  type ReactNode,
} from 'react';

export interface IncantationLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  children: ReactNode;
}

export type IncantationLinkComponent = ComponentType<IncantationLinkProps>;

function DefaultLink({ to, children, ...rest }: IncantationLinkProps) {
  return (
    <a href={to} {...rest}>
      {children}
    </a>
  );
}

const LinkContext = createContext<IncantationLinkComponent>(DefaultLink);

export interface IncantationProviderProps {
  linkComponent?: IncantationLinkComponent;
  children: ReactNode;
}

export function IncantationProvider({
  linkComponent = DefaultLink,
  children,
}: IncantationProviderProps) {
  return (
    <LinkContext.Provider value={linkComponent}>
      {children}
    </LinkContext.Provider>
  );
}

export function Link(props: IncantationLinkProps) {
  const Component = useContext(LinkContext);
  return <Component {...props} />;
}
