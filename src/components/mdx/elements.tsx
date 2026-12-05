import Link from "next/link";
import type { ComponentProps } from "react";

// The base elements MDX emits, mapped to token classes. Correct and readable, not designed (PORT-13).

export const elements = {
  h2: (props: ComponentProps<"h2">) => (
    <h2 className="mt-12 mb-4 font-serif text-h2 font-semibold" {...props} />
  ),
  h3: (props: ComponentProps<"h3">) => (
    <h3 className="mt-8 mb-3 font-serif text-h3 font-semibold" {...props} />
  ),
  p: (props: ComponentProps<"p">) => <p className="my-4" {...props} />,
  ul: (props: ComponentProps<"ul">) => (
    <ul className="my-4 list-disc pl-6" {...props} />
  ),
  ol: (props: ComponentProps<"ol">) => (
    <ol className="my-4 list-decimal pl-6" {...props} />
  ),
  li: (props: ComponentProps<"li">) => <li className="my-1" {...props} />,
  code: (props: ComponentProps<"code">) => (
    <code className="font-mono text-meta" {...props} />
  ),
  pre: (props: ComponentProps<"pre">) => (
    <pre
      className="my-6 overflow-x-auto rounded-md bg-surface-muted p-4"
      {...props}
    />
  ),
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote
      className="my-6 border-l border-border-strong pl-4 text-text-muted"
      {...props}
    />
  ),
  // Underlined: in running text, colour alone must not be what marks a link (WCAG 1.4.1).
  // Site-relative links use next/link (client navigation, no full reload).
  a: ({ href = "", ...props }: ComponentProps<"a">) =>
    href.startsWith("/") ? (
      <Link href={href} className="underline" {...props} />
    ) : (
      <a href={href} className="underline" {...props} />
    ),
  strong: (props: ComponentProps<"strong">) => (
    <strong className="font-semibold" {...props} />
  ),
  em: (props: ComponentProps<"em">) => <em className="italic" {...props} />,
};
