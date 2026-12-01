import { Button } from "@available-pictures/ui/button";

interface MailtoProps
  extends
    Pick<React.ComponentProps<typeof Button>, "disabled" | "loading" | "size" | "variant">,
    React.AnchorHTMLAttributes<HTMLAnchorElement> {
  email: string;
  children?: React.ReactNode;
}

function Mailto({ disabled, email, loading, size, variant, ...props }: MailtoProps) {
  const href = `mailto:${email}`;

  return (
    <Button
      variant={variant}
      disabled={disabled}
      size={size}
      loading={loading}
      render={<a href={href} {...props} />}
    />
  );
}

export default Mailto;
