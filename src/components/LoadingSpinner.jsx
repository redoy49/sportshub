import { ScaleLoader } from "react-spinners";

const LoadingSpinner = ({
  loading = true,
  color = "#4f8a4f",
  height = 32,
  width = 4,
  margin = 2,
  inline = false,
}) => {
  if (!loading) return null;

  if (inline) {
    return (
      <div className="flex items-center justify-center py-10" role="status" aria-live="polite">
        <ScaleLoader
          color={color}
          height={height}
          width={width}
          margin={margin}
          aria-label="Loading content"
        />
        <span className="sr-only">Loading content, please wait...</span>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-base-100/80 backdrop-blur-xs z-50">
      <div role="status" aria-live="polite">
        <ScaleLoader
          color={color}
          height={height}
          width={width}
          margin={margin}
          aria-label="Loading content"
        />
        <span className="sr-only">Loading content, please wait...</span>
      </div>
    </div>
  );
};

export default LoadingSpinner;
