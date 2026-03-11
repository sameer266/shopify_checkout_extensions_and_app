import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useState } from "preact/hooks";
import { useApplyNoteChange } from "@shopify/ui-extensions/checkout/preact";

export default function () {
  render(<Extension />, document.body);
}

function Extension() {
  const [deliveryNote, setDeliveryNote] = useState("");
  const applyNoteChange = useApplyNoteChange();

  return (
    <s-stack direction="block" gap="base">
      
      <s-text-field
        label="Cusomer Note"
        multiline={10}
        icon="note"
        value={deliveryNote}
        onChange={(value) => {
          const val = typeof value === "string" ? value : value.target.value;
          setDeliveryNote(val);
          applyNoteChange({
            type: "updateNote",
            note: val,
          });
        }}
      />
    </s-stack>
  );
}
