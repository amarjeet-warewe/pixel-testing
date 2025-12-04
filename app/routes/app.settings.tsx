import { Form } from "react-router";

export default function SettingsPage() {
  return (
    <s-page heading="Settings">
      <s-section heading="App Settings">
        <s-paragraph>
          Configure your app settings here.
        </s-paragraph>
        <Form method="post">
          <s-text-field name="appName" label="App Name" value="Omega Pixel" />
          <s-text-field name="apiKey" label="API Key" />
          <s-button slot="primary-action" type="submit">Save Settings</s-button>
        </Form>
      </s-section>
      <s-section slot="aside" heading="Resources">
        <s-unordered-list>
          <s-list-item>
            <s-link
              href="https://shopify.dev/docs/apps/settings"
              target="_blank"
            >
              App settings best practices
            </s-link>
          </s-list-item>
        </s-unordered-list>
      </s-section>
    </s-page>
  );
}