import { Button } from "@available-pictures/ui/button";

function PlainLink(props: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <Button
      variant="link"
      className="h-fit border-none select-text p-0 text-[length:inherit]"
      render={<a {...props} />}
    />
  );
}

export default PlainLink;
