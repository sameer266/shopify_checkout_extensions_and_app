import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useState } from "preact/hooks";
import {
  useApplyAttributeChange,
  useBuyerJourneyIntercept,
  useAttributeValues,
} from "@shopify/ui-extensions/checkout/preact";

export default function () {
  render(<Extension />, document.body);
}

function Extension() {

  const [savedNote] = useAttributeValues(['delivery_note']);
  const [deliveryNote, setDeliveryNote] = useState(savedNote || "");
  const [checked, setChecked] = useState(false);
  const [validationError, setValidationError] = useState("");
  const applyAttributeChange = useApplyAttributeChange();





  useBuyerJourneyIntercept(({ canBlockProgress }) => {
    // Check if the store allows this extension to block progress
    if (canBlockProgress && checked && deliveryNote.trim() === "") {
      setValidationError("Delivery note is required when the checkbox is checked.");
      return {
        behavior: "block",
        reason: "Delivery note is required when the checkbox is checked.",
        errors: [
          {
            message: "Please enter your delivery instructions.",
            // Pointing the error to the specific attribute field
            target: "$.cart.attributes.delivery_note",
          },
        ],
      };
    }

    return { behavior: "allow" };
  });

  return (
    <s-stack direction="block" gap="base">
      <s-checkbox
        label="This note is for delivery instructions only"
        checked={checked}
        onChange={(event) => {setChecked(event.target.checked)


        if(!event.target.value){
          setValidationError("");
          setDeliveryNote("");
           applyAttributeChange({
                type: "updateAttribute",
                key: "delivery_note",
                value: "",
              });
        
        }
        }
        }
      />

      {checked && (
        <s-stack direction="block" gap="base">
          <s-text variant="headingMd">Delivery Notes</s-text>
          <s-text-field
            label="Instructions"
            error={validationError}
            value={deliveryNote}
            onChange={(value) => {
              const val = typeof value === "string" ? value : value.target.value;
              
              setDeliveryNote(val);
              setValidationError("")
              applyAttributeChange({
                type: "updateAttribute",
                key: "delivery_note",
                value: val,
              });
            }}
          />
        </s-stack>
      )}
    </s-stack>
  );
}



