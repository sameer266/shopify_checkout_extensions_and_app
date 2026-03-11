import React, { useEffect, useState } from "react";
import { Page, Layout, Card, Box, Text, DataTable } from "@shopify/polaris";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { SaveDropDown } from "../components";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function HomePage() {
  const [storeInfo, setStoreInfo] = useState({ name: "", sales: 0 });
  const [productsCount, setProductsCount] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const shopRes = await fetch("/api/store/info");
        const shopJson = await shopRes.json();
        if (shopJson.data) {
          const shop = shopJson.data[0];
          setStoreInfo({ name: shop.name, sales: shop.total_sales });
        }

        const productsRes = await fetch("/api/products/count");
        const productsJson = await productsRes.json();
        setProductsCount(productsJson.count);

        const ordersRes = await fetch("/api/orders/count");
        const ordersJson = await ordersRes.json();
        setOrdersCount(ordersJson.count);

        const collectionsRes = await fetch("/api/collections");
        const collectionsJson = await collectionsRes.json();
        setCollections(
          collectionsJson.collections.map((c) => [
            c.node.id,
            c.node.title,
            c.node.handle,
          ])
        );
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <Page fullWidth>Loading dashboard...</Page>;

  const chartData = {
    labels: ["Products", "Orders", "Sales"],
    datasets: [
      {
        label: "Count",
        data: [productsCount, ordersCount, storeInfo.sales],
        backgroundColor: ["#3f51b5", "#f50057", "#00bcd4"],
      },
    ],
  };

  return (
    <Page fullWidth >
      <Layout >
        {/* Summary boxes */}
        <Layout.Section oneHalf>
          <Card>
            <Box padding="4">
              <Text as="h3" variant="headingMd">Store Name</Text>
              <Text as="p">{storeInfo.name}</Text>
            </Box>
          </Card>
        </Layout.Section>

        <Layout.Section oneHalf>
          <Card>
            <Box padding="4">
              <Text as="h3" variant="headingMd">Total Products</Text>
              <Text as="p">{productsCount}</Text>
            </Box>
          </Card>
        </Layout.Section>

        <Layout.Section oneHalf>
          <Card>
            <Box padding="4">
              <Text as="h3" variant="headingMd">Total Orders</Text>
              <Text as="p">{ordersCount}</Text>
            </Box>
          </Card>
        </Layout.Section>

        {/* Chart */}
        <Layout.Section fullWidth>
          <Card>
            <Box padding="4">
              <Bar data={chartData} />
            </Box>
          </Card>
        </Layout.Section>

        {/* Collections table */}
        <Layout.Section fullWidth>
          <Card>
            <Box padding="4">
              <DataTable
                columnContentTypes={["text", "text", "text"]}
                headings={["ID", "Title", "Handle"]}
                rows={collections}
              />
            </Box>
          </Card>
        </Layout.Section>

        <SaveDropDown/>
      </Layout>
    </Page>
  );
}