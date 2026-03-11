import React from 'react'
import { Layout, LegacyCard } from "@shopify/polaris";

export function Orders() {
  return (
      <Layout>
            <Layout.Section oneHalf>
              <LegacyCard title="Order details" sectioned>
                <p>
                  Use to follow a normal section with a secondary section to create
                  a 2/3 + 1/3 layout on detail pages (such as individual product or
                  order pages). Can also be used on any page that needs to structure
                  a lot of content. This layout stacks the columns on small screens.
                </p>
              </LegacyCard>
            </Layout.Section>
            <Layout.Section oneThird >
              <LegacyCard title="Tags"   sectioned>
                <p>Add tags to your order.</p>
              </LegacyCard>
    
      
            </Layout.Section>
    
            <Layout.Section oneThird>
             
              <LegacyCard sectioned title="Timeline"> 
                <p>Timeline of order events.</p>
              </LegacyCard>
    
            </Layout.Section>
          </Layout>
  )
}

