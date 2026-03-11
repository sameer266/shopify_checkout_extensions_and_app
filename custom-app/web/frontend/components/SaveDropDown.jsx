import { useState, useCallback, useEffect } from 'react';
import { Page, Card, TextField, Button, VerticalStack, Text } from '@shopify/polaris';

export function SaveDropDown() {
  const [optionsText, setOptionsText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  // 1. Fetch current options from the server on mount
  useEffect(() => {
    async function fetchOptions() {
      try {
        const response = await fetch('/api/get-options');
        if (response.ok) {
          const data = await response.json();
          // If metafield exists, set it; otherwise keep it empty or default
          if (data.value) {
            setOptionsText(data.value);
          }
        }
      } catch (err) {
        console.error("Failed to fetch existing options:", err);
      } finally {
        setIsFetching(false);
      }
    }
    fetchOptions();
  }, []);

  const handleSave = useCallback(async () => {
    if (!optionsText.trim()) return;
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/save-options', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locationOption: optionsText }),
      });
      
      if (response.ok) {
        console.log("Options saved successfully!");
      }
    } catch (err) {
      console.error("Network error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [optionsText]);

  return (
    <Page title="Checkout Settings">
      <Card>
        <VerticalStack gap="400">
          <Text variant="headingMd" as="h2">Configure Dropdown Options</Text>
          
          <TextField
            label="Options (One per line)"
            value={optionsText}
            onChange={(val) => setOptionsText(val)}
            helpText="Press Enter to add a new option."
            multiline={4}
            autoComplete="off"
            disabled={isFetching} // Disable while loading existing data
            placeholder={isFetching ? "Loading options..." : "Enter each option on a new line..."}
          />
          
          <Button 
            loading={isLoading} 
            primary 
            onClick={handleSave}
            disabled={isFetching}
          >
            {isFetching ? "Loading..." : "Update & Save"}
          </Button>
        </VerticalStack>
      </Card>
    </Page>
  );
}
