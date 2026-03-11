import React, { useEffect, useState } from "react";
import { Page, Layout, Card, DataTable, Text } from "@shopify/polaris";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await fetch("/api/customers");
        const data = await res.json();
        console.log("Fetched customers data:", data);


        const rows = data.customers.map((c) => [
          c.id,
          `${c.first_name} ${c.last_name}`,
          c.email || "N/A",
        ]);
        setCustomers(rows);
      } catch (err) {
        console.error("Error fetching customers:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  if (loading) return <Page fullWidth>Loading customers...</Page>;

  return (
    <Page fullWidth>
      <Layout>
        <Layout.Section>
          <Card title="Customers" sectioned>
            {customers.length > 0 ? (
              <DataTable
                columnContentTypes={["text", "text", "text"]}
                headings={["ID", "Name", "Email"]}
                rows={customers}
              />
            ) : (
              <Text>No customers found</Text>
            )}
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}