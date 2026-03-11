import React, { useEffect, useState } from "react";
import { Page, Layout, Card, DataTable, Text } from "@shopify/polaris";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch("/api/orders");
        const data = await res.json();
        // Map orders to table rows [id, name, total price]
        const rows = data.orders.map((o) => [
          o.id,
          o.name,
          o.total_price || "N/A",
        ]);
        setOrders(rows);
      } catch (err) {
        console.error("Error fetching orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) return <Page fullWidth>Loading orders...</Page>;

  return (
    <Page fullWidth>
      <Layout>
        <Layout.Section>
          <Card title="Orders" sectioned>
            {orders.length > 0 ? (
              <DataTable
                columnContentTypes={["text", "text", "text"]}
                headings={["ID", "Order Name", "Total Price"]}
                rows={orders}
              />
            ) : (
              <Text>No orders found</Text>
            )}
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}