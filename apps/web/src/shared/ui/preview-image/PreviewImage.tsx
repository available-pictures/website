import * as React from "react";

import { AspectRatio } from "@available-pictures/ui/aspect-ratio";
import { cn } from "@available-pictures/ui/lib/utils";
import { Skeleton } from "@available-pictures/ui/skeleton";
import { ImageOff } from "lucide-react";

type PreviewImageProps = React.ComponentProps<typeof AspectRatio> & React.ComponentProps<"img">;

function isImageFailed(img: HTMLImageElement) {
  // complete === true and naturalWidth === 0 → the attempt happened, but it failed
  return img.complete && img.naturalWidth === 0;
}

function PreviewImage({ ratio, src, ...props }: PreviewImageProps) {
  const ref = React.useRef<HTMLImageElement>(null);
  const [error, setError] = React.useState(false);

  const handleError = React.useCallback(() => setError(true), []);
  const handleLoad = React.useCallback(() => setError(false), []);

  React.useEffect(() => {
    const img = ref.current;

    if (!img) {
      return;
    }

    setError(isImageFailed(img));
  }, []);

  return (
    <AspectRatio ratio={ratio} {...props}>
      <Skeleton
        className={cn(
          "absolute inset-0 flex w-full h-full transition-opacity -z-10",
          error && "animate-none",
        )}
      >
        <ImageOff
          className={cn("m-auto transition-opacity", error ? "opacity-100" : "opacity-0")}
        />
      </Skeleton>
      <img
        {...props}
        ref={ref}
        src={src}
        className={cn(
          "rounded-md w-full h-full transition-opacity object-cover",
          error ? "opacity-0" : "opacity-100",
          props.className,
        )}
        onError={handleError}
        onLoad={handleLoad}
      />
    </AspectRatio>
  );
}

export default PreviewImage;
