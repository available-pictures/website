import { cn } from "@available-pictures/ui/lib/utils";

function PageHero({ className, children, ...props }: React.ComponentProps<"section">) {
  return (
    <section className={cn("border-grid", className)} {...props}>
      <div className="container flex m-auto flex-col items-center gap-2 px-8 my-8 text-center">
        {children}
      </div>
    </section>
  );
}

function PageHeroHeading({ className, ...props }: React.ComponentProps<"h1">) {
  return (
    <h1
      className={cn(
        "leading-tighter max-w-4xl font-semibold tracking-tight text-balance text-primary text-3xl sm:text-4xl lg:text-5xl lg:tracking-tighter",
        className,
      )}
      {...props}
    />
  );
}

function PageHeroDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      className={cn("max-w-4xl text-base text-balance text-foreground p-2 sm:text-lg", className)}
      {...props}
    />
  );
}

function PageActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex items-center justify-center gap-2 my-2 **:data-[slot=button]:shadow-none",
        className,
      )}
      {...props}
    />
  );
}

export { PageActions, PageHero, PageHeroDescription, PageHeroHeading };
