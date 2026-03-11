import React, { useEffect, useState } from "react";
import { Card, DataTable, Page, Layout, Text } from "@shopify/polaris";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("/api/products"); // Make sure this endpoint returns products list
        const data = await res.json();
      
        const rows = data.products.map((p) => [p.id, p.title, p.variants?.[0]?.price || "N/A"]);
        setProducts(rows);
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) return <Page fullWidth>Loading products...</Page>;

  return (
    <Page fullWidth>
      <Layout>
        <Layout.Section>
          <Card title="Products" sectioned>
            {products.length > 0 ? (
              <DataTable
                columnContentTypes={["text", "text", "text"]}
                headings={["ID", "Title", "Price"]}
                rows={products}
              />
            ) : (
              <Text>No products found</Text>
            )}
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}