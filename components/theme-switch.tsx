"use client";

import { FC, useState, useEffect } from "react";
import { VisuallyHidden } from "@react-aria/visually-hidden";
import { SwitchProps, useSwitch } from "@heroui/switch";
import { useTheme } from "next-themes";
import clsx from "clsx";

import { SunFilledIcon, MoonFilledIcon } from "@/components/icons";

export interface ThemeSwitchProps {
  className?: string;
  classNames?: SwitchProps["classNames"];
}

export const ThemeSwitch: FC<ThemeSwitchProps> = ({
  className,
  classNames,
}) => {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Ensure mounted is updated before rendering dependent logic
  useEffect(() => {
    setMounted(true);
  }, []);

  // Avoid rendering theme-dependent content until after the component has mounted
  const isDark = mounted ? resolvedTheme === "dark" : false;

  const onChange = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const { Component, slots, getBaseProps, getInputProps, getWrapperProps } =
    useSwitch({
      isSelected: isDark,
      "aria-label": `Switch to ${isDark ? "light" : "dark"} mode`,
      onChange,
    });

  // Render null until after mounted
  if (!mounted) return null;

  return (
    <Component
      {...getBaseProps({
        className: clsx(
          "transition-opacity hover:opacity-80 cursor-pointer",
          className,
          classNames?.base
        ),
      })}
    >
      <VisuallyHidden>
        <input {...getInputProps()} />
      </VisuallyHidden>
      <div
        {...getWrapperProps()}
        className={slots.wrapper({
          class: clsx(
            "w-auto h-auto bg-transparent rounded-lg flex items-center justify-center focus:outline-none focus:ring-0",
            classNames?.wrapper
          ),
        })}
      >
        {isDark ? (
          <SunFilledIcon className="text-white" size={22} />
        ) : (
          <MoonFilledIcon className="text-gray-500" size={22} />
        )}
      </div>
    </Component>
  );
};
