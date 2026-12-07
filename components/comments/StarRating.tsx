import { Star } from "lucide-react";

/** Five stars, filled up to the rounded rating. Decorative: the caller labels it. */
export const StarRating = ({
  rating,
  className = "h-3.5 w-3.5",
}: {
  rating: number;
  className?: string;
}) => {
  const filled = Math.round(rating);

  return (
    <span className="flex gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={className}
          fill={index < filled ? "currentColor" : "none"}
          strokeWidth={index < filled ? 0 : 1.5}
        />
      ))}
    </span>
  );
};
