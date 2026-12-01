import Anchors from "./Anchors";
import Features from "./Features.astro";
import Container from "./Header.astro";

export const Header = Object.assign(Container, {
  Features,
  Anchors,
});

export default Header;
