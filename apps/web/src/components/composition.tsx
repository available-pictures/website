import { Magnetic, Button } from "@available-pictures/ui";
import { Polymorphic } from "./polymorphic";
import { Wrapper } from "./wrapper";

export function Composition() {
  return (
    <Wrapper
      wrapper={true ? <Magnetic friction={50} /> : <></>}
    >
      <Polymorphic
        as="a"
        to={Button}
        href="#button"
        size="lg"
      >
        Subscribe
      </Polymorphic>
    </Wrapper>
  )
}