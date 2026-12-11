import * as React from "react"
import { cn } from "./Button"

const TabsContext = React.createContext<{
  value: string;
  onValueChange: (value: string) => void;
  orientation: "horizontal" | "vertical";
}>({ value: "", onValueChange: () => {}, orientation: "horizontal" });

const Tabs = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    defaultValue?: string;
    value?: string;
    onValueChange?: (value: string) => void;
    orientation?: "horizontal" | "vertical";
  }
>(({ className, defaultValue, value, onValueChange, orientation = "horizontal", ...props }, ref) => {
  const [internalValue, setInternalValue] = React.useState(defaultValue || "");
  const currentValue = value !== undefined ? value : internalValue;
  const handleValueChange = React.useCallback(
    (newValue: string) => {
      if (value === undefined) {
        setInternalValue(newValue);
      }
      onValueChange?.(newValue);
    },
    [onValueChange, value]
  );

  return (
    <TabsContext.Provider value={{ value: currentValue, onValueChange: handleValueChange, orientation }}>
      <div
        ref={ref}
        data-orientation={orientation}
        className={cn(
          orientation === "vertical" ? "flex flex-row gap-2" : "",
          className
        )}
        {...props}
      />
    </TabsContext.Provider>
  )
})
Tabs.displayName = "Tabs"

const TabsList = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { orientation } = React.useContext(TabsContext);
  return (
    <div
      ref={ref}
      role="tablist"
      aria-orientation={orientation}
      className={cn(
        "inline-flex h-(--joy-control-sm) items-center justify-center rounded-md bg-joy-hover p-0.5 text-joy-muted",
        orientation === "vertical" && "flex flex-col h-auto items-stretch",
        className
      )}
      {...props}
    />
  )
})
TabsList.displayName = "TabsList"

const TabsTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { value: string }
>(({ className, value, ...props }, ref) => {
  const { value: selectedValue, onValueChange, orientation } = React.useContext(TabsContext);
  const isSelected = selectedValue === value;

  return (
    <button
      ref={ref}
      role="tab"
      aria-selected={isSelected}
      aria-controls={`panel-${value}`}
      id={`tab-${value}`}
      tabIndex={0}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-joy-focus disabled:pointer-events-none disabled:opacity-45",
        orientation === "vertical"
          ? "justify-start w-full text-left rounded-md font-normal text-joy-fg-secondary hover:bg-joy-hover hover:text-joy-fg"
          : "h-full border border-transparent hover:text-joy-fg",
        isSelected &&
          (orientation === "vertical"
            ? "bg-joy-selected font-medium text-joy-fg hover:bg-joy-selected"
            : "border-joy-border-strong bg-joy-surface text-joy-fg"),
        className
      )}
      onClick={() => onValueChange(value)}
      {...props}
    />
  );
})
TabsTrigger.displayName = "TabsTrigger"

const TabsContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { value: string; forceMount?: boolean }
>(({ className, value, forceMount, children, ...props }, ref) => {
  const { value: selectedValue, orientation } = React.useContext(TabsContext);
  const isSelected = selectedValue === value;

  if (!isSelected && !forceMount) return null;

  return (
    <div
      ref={ref}
      role="tabpanel"
      id={`panel-${value}`}
      aria-labelledby={`tab-${value}`}
      hidden={!isSelected}
      className={cn(
        "mt-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-joy-focus",
        orientation === "vertical" ? "mt-0 flex-1" : "",
        !isSelected && "hidden",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
})
TabsContent.displayName = "TabsContent"

export { Tabs, TabsList, TabsTrigger, TabsContent }
