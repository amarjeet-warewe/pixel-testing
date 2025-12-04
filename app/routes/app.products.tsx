import type { LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(
    `#graphql
      query getProducts($first: Int!) {
        products(first: $first) {
          edges {
            node {
              id
              title
              handle
              status
              variants(first: 1) {
                edges {
                  node {
                    id
                    price
                  }
                }
              }
            }
          }
        }
      }`,
    {
      variables: {
        first: 10,
      },
    },
  );

  const responseJson = await response.json();

  return {
    products: responseJson.data?.products?.edges || [],
  };
};

export default function ProductsPage() {
  const { products } = useLoaderData<typeof loader>();

  return (
    <s-page heading="Products">
      <s-section heading="Product List">
        <s-paragraph>
          Here are your products.
        </s-paragraph>
        {products.length > 0 ? (
          <s-unordered-list>
            {products.map(({ node: product }: any) => (
              <s-list-item key={product.id}>
                <s-text>{product.title} - ${product.variants.edges[0]?.node?.price || 'N/A'}</s-text>
              </s-list-item>
            ))}
          </s-unordered-list>
        ) : (
          <s-paragraph>No products found.</s-paragraph>
        )}
      </s-section>
    </s-page>
  );
}