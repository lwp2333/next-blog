import type { ComponentType } from "react";

type MDXComponents = Record<string, ComponentType | string>;

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
  };
}
