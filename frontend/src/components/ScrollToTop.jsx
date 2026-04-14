import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant", // We want an instant snap to top for better UX on navigation
    });
  }, [pathname]);

  return null;
};

export default ScrollToTop;
