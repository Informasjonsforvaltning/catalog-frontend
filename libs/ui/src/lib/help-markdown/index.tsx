"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import classNames from "classnames";
import { Link, Popover } from "@digdir/designsystemet-react";
import { Markdown } from "@fellesdatakatalog/ui";
import type { Placement } from "@floating-ui/react";
import styles from "./help-markdown.module.scss";

export type HelpTextProps = {
  /**
   * Required descriptive label for screen readers.
   **/
  "aria-label": string;
  /**
   * Placement of the Popover.
   * @default 'right'
   */
  placement?: Placement;

  severity?: "info" | "warning" | "danger";
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color">;

export const HelpMarkdown = forwardRef<HTMLButtonElement, HelpTextProps>(
  function HelpMarkdown(
    { placement = "right-end", severity = "info", children, ...rest },
    ref,
  ) {
    return (
      <Popover.TriggerContext>
        <Popover.Trigger
          className={classNames(styles.helpMarkdown, styles[severity])}
          ref={ref}
          variant="tertiary"
          data-size="md"
          {...rest}
        />
        <Popover data-size="sm" placement={placement} data-color={severity}>
          {typeof children === "string" ? (
            <div className={styles.markdownContent}>
              <Markdown
                locale="nb"
                components={{
                  a: ({
                    node: _node,
                    href,
                    children: linkChildren,
                    ...props
                  }) => {
                    const targetBlank =
                      href?.startsWith("http://") ||
                      href?.startsWith("https://");
                    return (
                      <Link
                        href={href}
                        {...(targetBlank ? { target: "_blank" } : {})}
                        {...props}
                      >
                        {linkChildren}
                      </Link>
                    );
                  },
                }}
              >
                {children}
              </Markdown>
            </div>
          ) : (
            children
          )}
        </Popover>
      </Popover.TriggerContext>
    );
  },
);
