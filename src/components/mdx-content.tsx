import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

function SmartLink({ href = "", ...props }: ComponentPropsWithoutRef<"a">) {
  if (href.startsWith("/")) {
    return <Link href={href} {...props} />;
  }

  return <a href={href} target="_blank" rel="noreferrer" {...props} />;
}

export const mdxComponents = {
  a: SmartLink,
};
