/**
 * Test 1: react-aria-components — children prop resolution
 *
 * Without GVS: passes
 * With GVS: "Type '{ children: string; }' has no properties in common
 *            with type 'IntrinsicAttributes & LabelProps'"
 *
 * Workaround: packageExtensions adding @types/react to react-aria-components
 */
import {
  DialogTrigger,
  Dialog,
  Button,
  Heading,
  Modal,
  ModalOverlay,
} from "react-aria-components";

export function MyDialog() {
  return (
    <DialogTrigger>
      <Button>Open</Button>
      <ModalOverlay>
        <Modal>
          <Dialog>
            <Heading slot="title">Hello</Heading>
            <p>Content here</p>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}
